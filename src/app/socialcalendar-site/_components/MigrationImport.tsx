'use client';

import { useEffect, useRef, useState } from 'react';
import { findDuplicateWorkspaces, remapBackupIds } from '../_lib/backup';
import {
  MIGRATION_PROTOCOL,
  applyLocalStorage,
  isMigrationMessage,
  isTrustedReply,
  summarizePayload,
  validateMigrationPayload,
  type MigrationPayload,
} from '../_lib/migration';
import { LEGACY_ORIGIN } from '../_lib/site';
import { useStore } from '../_lib/store';

const DISMISS_KEY = 'sc-migration:dismissed';
const DONE_KEY = 'sc-migration:done';
const BRIDGE_URL = `${LEGACY_ORIGIN}/migrate-bridge`;

type State =
  | { kind: 'idle' }
  | { kind: 'waiting' }
  | { kind: 'preview'; payload: MigrationPayload; duplicates: string[] }
  | { kind: 'importing' }
  | { kind: 'done' }
  | { kind: 'error'; message: string };

/**
 * Apex side of the subdomain -> path data handover. Nothing is read
 * from the legacy origin until the user clicks here AND clicks
 * "Share my data" inside the bridge frame (consent on the origin
 * that owns the data). Replies are accepted only from the exact
 * legacy origin, from the iframe created here, with our nonce, and
 * the payload is re-validated before import (see _lib/migration.ts).
 * If the bridge is unreachable, the export/import fallback below
 * (backup file from the legacy bridge page, restore in Data tab)
 * always works.
 */
export default function MigrationImport() {
  const store = useStore();
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const nonceRef = useRef<string>('');
  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (window.location.origin !== 'https://freeqrcode.tools') return;
    if (!window.location.pathname.startsWith('/social-media-calendar')) return;
    if (window.localStorage.getItem(DISMISS_KEY) || window.localStorage.getItem(DONE_KEY)) return;
    setVisible(true);
  }, []);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  if (!visible) return null;

  const cleanupFrame = () => {
    window.clearTimeout(timeoutRef.current);
    iframeRef.current?.remove();
    iframeRef.current = null;
  };

  const fail = (message: string) => {
    cleanupFrame();
    setState({ kind: 'error', message });
  };

  const start = () => {
    setState({ kind: 'waiting' });
    const nonce = crypto.randomUUID();
    nonceRef.current = nonce;
    const iframe = document.createElement('iframe');
    iframe.src = BRIDGE_URL;
    iframe.title = 'Social Media Calendar data handover';
    iframe.className = 'mt-3 h-56 w-full rounded-md border border-border bg-background';
    iframeRef.current = iframe;

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== LEGACY_ORIGIN || event.source !== iframe.contentWindow) return;
      if (!isMigrationMessage(event.data)) return;
      if (event.data.type === 'sc-migrate:ready') {
        iframe.contentWindow?.postMessage(
          { type: 'sc-migrate:request', protocol: MIGRATION_PROTOCOL, nonce },
          LEGACY_ORIGIN
        );
        return;
      }
      if (!isTrustedReply(event, iframe.contentWindow, nonce)) return;
      window.removeEventListener('message', onMessage);
      if (event.data.type === 'sc-migrate:declined') {
        fail('You chose not to share the data. Nothing was imported.');
        return;
      }
      if (event.data.type === 'sc-migrate:error') {
        fail(event.data.message);
        return;
      }
      if (event.data.type === 'sc-migrate:data') {
        const problems = validateMigrationPayload(event.data.payload);
        if (problems.length) {
          fail(`The received data failed validation: ${problems.join(' ')}`);
          return;
        }
        cleanupFrame();
        const duplicates = findDuplicateWorkspaces(
          event.data.payload.backup,
          store.workspaces.map((w) => w.id)
        );
        setState({ kind: 'preview', payload: event.data.payload, duplicates });
      }
    };
    window.addEventListener('message', onMessage);
    timeoutRef.current = window.setTimeout(() => {
      window.removeEventListener('message', onMessage);
      fail(
        'The old site did not respond. Use the backup-file fallback below instead — it always works.'
      );
    }, 60_000);
    document.getElementById('sc-migration-frame-slot')?.appendChild(iframe);
  };

  const doImport = async (asCopy: boolean) => {
    if (state.kind !== 'preview' || !store.repo) return;
    setState({ kind: 'importing' });
    try {
      const backup = asCopy ? remapBackupIds(state.payload.backup) : state.payload.backup;
      await store.repo.importAll(backup.data, 'merge');
      applyLocalStorage(state.payload.localStorage, window.localStorage);
      window.localStorage.setItem(DONE_KEY, '1');
      await store.reload();
      setState({ kind: 'done' });
    } catch {
      setState({
        kind: 'error',
        message: 'Import failed in this browser. Your old data is untouched — try the backup-file fallback.',
      });
    }
  };

  const dismiss = () => {
    cleanupFrame();
    window.localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  };

  return (
    <section
      className="mb-4 rounded-lg border border-sky-300 bg-sky-50 px-4 py-3 text-sm text-sky-950 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-50"
      aria-label="Bring your calendar from the old address"
    >
      <strong>Social Media Calendar has moved to this address.</strong>{' '}
      {state.kind === 'done' ? (
        <span>Your calendar was imported from the old address. You can keep using it here.</span>
      ) : (
        <span>
          If you used it at socialcalendar.freeqrcode.tools, your workspaces are still saved in
          this browser under the old address. Bring them here — nothing is read until you confirm
          inside the box below.
        </span>
      )}
      <div id="sc-migration-frame-slot" />
      {state.kind === 'preview' && (
        <p className="mt-2" role="status">
          Found {summarizePayload(state.payload).workspaces} workspace(s),{' '}
          {summarizePayload(state.payload).posts} post(s) and{' '}
          {summarizePayload(state.payload).media} media file(s) at the old address.
          {state.duplicates.length > 0 &&
            ' A workspace with the same identity already exists here — import as a copy to keep both.'}
        </p>
      )}
      {state.kind === 'error' && (
        <p className="mt-2" role="alert">
          {state.message}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {state.kind === 'idle' || state.kind === 'error' ? (
          <button
            type="button"
            className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground"
            onClick={start}
          >
            Bring my calendar here
          </button>
        ) : null}
        {state.kind === 'waiting' && <span role="status">Waiting for your confirmation below…</span>}
        {state.kind === 'preview' && (
          <>
            <button
              type="button"
              className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground"
              onClick={() => void doImport(false)}
            >
              Import
            </button>
            {state.duplicates.length > 0 && (
              <button
                type="button"
                className="rounded-md border border-border bg-background px-3 py-1.5"
                onClick={() => void doImport(true)}
              >
                Import as a copy
              </button>
            )}
          </>
        )}
        {state.kind === 'importing' && <span role="status">Importing…</span>}
        {state.kind !== 'done' && (
          <button
            type="button"
            className="rounded-md border border-border bg-background px-3 py-1.5"
            onClick={dismiss}
          >
            Not now
          </button>
        )}
      </div>
      <p className="mt-2 text-xs opacity-80">
        Backup-file fallback: open{' '}
        <a className="underline" href={BRIDGE_URL} target="_blank" rel="noreferrer">
          the old address&apos;s export page
        </a>
        , download your backup, then restore it from the Data tab here. Media files are included.
      </p>
    </section>
  );
}
