'use client';

import { useEffect, useRef, useState } from 'react';
import { buildBackup, encodeBackupForJson } from '../_lib/backup';
import { downloadText } from '../_lib/exporters';
import {
  MIGRATION_PROTOCOL,
  collectLocalStorage,
  isTrustedRequest,
} from '../_lib/migration';
import { createRepository } from '../_lib/repository';
import { APEX_ORIGIN } from '../_lib/site';

type State = 'standalone' | 'awaiting-consent' | 'sending' | 'sent' | 'declined' | 'error';

/**
 * Legacy-origin side of the migration handover, served only at
 * socialcalendar.freeqrcode.tools/migrate-bridge (the proxy 301s
 * every other legacy path to the apex). Framed by the apex app, it
 * waits for a request from the exact apex parent window, then asks
 * the user — here, on the origin that owns the data — before reading
 * anything. The reply goes to the exact apex origin, never '*'.
 * Visited directly, it is the export page for the backup-file
 * fallback. It never deletes the legacy data.
 */
export default function MigrateBridge() {
  const [state, setState] = useState<State>('standalone');
  const [message, setMessage] = useState('');
  const nonceRef = useRef('');

  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent) => {
      if (!isTrustedRequest(event, window.parent)) return;
      nonceRef.current = event.data.nonce;
      setState('awaiting-consent');
    };
    window.addEventListener('message', onMessage);
    // Announce readiness to the apex origin only; if this frame was
    // embedded by any other site the message is simply not delivered.
    window.parent.postMessage(
      { type: 'sc-migrate:ready', protocol: MIGRATION_PROTOCOL },
      APEX_ORIGIN
    );
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const share = async () => {
    setState('sending');
    try {
      const repo = await createRepository();
      const backup = await buildBackup(repo);
      window.parent.postMessage(
        {
          type: 'sc-migrate:data',
          protocol: MIGRATION_PROTOCOL,
          nonce: nonceRef.current,
          payload: { backup, localStorage: collectLocalStorage(window.localStorage) },
        },
        APEX_ORIGIN
      );
      setState('sent');
    } catch {
      window.parent.postMessage(
        {
          type: 'sc-migrate:error',
          protocol: MIGRATION_PROTOCOL,
          nonce: nonceRef.current,
          message: 'Could not read the data saved at the old address in this browser.',
        },
        APEX_ORIGIN
      );
      setState('error');
    }
  };

  const decline = () => {
    window.parent.postMessage(
      { type: 'sc-migrate:declined', protocol: MIGRATION_PROTOCOL, nonce: nonceRef.current },
      APEX_ORIGIN
    );
    setState('declined');
  };

  const exportFile = async () => {
    try {
      const repo = await createRepository();
      const backup = await encodeBackupForJson(await buildBackup(repo));
      downloadText(
        `socialcalendar-backup-${new Date().toISOString().slice(0, 10)}.json`,
        JSON.stringify(backup, null, 2),
        'application/json'
      );
      setMessage('Backup downloaded. Restore it from the Data tab at the new address.');
    } catch {
      setMessage('Export failed in this browser.');
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold">Your Social Media Calendar has moved</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        The calendar now lives at freeqrcode.tools/social-media-calendar. Workspaces you saved in
        this browser under this old address are still here — they were never uploaded anywhere.
      </p>
      {state === 'awaiting-consent' && (
        <div className="mt-6 rounded-lg border border-border p-4">
          <p className="text-sm">
            Share the calendar data saved in this browser with{' '}
            <strong>freeqrcode.tools</strong> so it can be imported at the new address? Nothing
            leaves this device; the data is handed directly between the two pages in your browser.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              onClick={() => void share()}
            >
              Share my data
            </button>
            <button
              type="button"
              className="rounded-md border border-border px-4 py-2 text-sm"
              onClick={decline}
            >
              Not now
            </button>
          </div>
        </div>
      )}
      {state === 'sending' && <p className="mt-6 text-sm" role="status">Sending…</p>}
      {state === 'sent' && (
        <p className="mt-6 text-sm" role="status">
          Sent. Confirm the import in the page around this box. Your data also remains here as a
          backup.
        </p>
      )}
      {state === 'declined' && (
        <p className="mt-6 text-sm" role="status">Nothing was shared.</p>
      )}
      {state === 'error' && (
        <p className="mt-6 text-sm" role="alert">
          Something went wrong reading your saved data. Try the backup download below.
        </p>
      )}
      <div className="mt-8 border-t border-border pt-6">
        <h2 className="font-semibold">Prefer a backup file?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Download a full backup (media included) and restore it from the Data tab at the new
          address.
        </p>
        <button
          type="button"
          className="mt-3 rounded-md border border-border px-4 py-2 text-sm"
          onClick={() => void exportFile()}
        >
          Download my backup
        </button>
        {message && (
          <p className="mt-3 text-sm" role="status">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
