'use client';

/**
 * Apex importer for the invoice subdomain migration.
 *
 * Rendered on freeqrcode.tools/invoice-generator/app (src/app/invoice-site/
 * page.tsx, directly above <InvoiceApp />) until the migrated flag is set.
 * Clicking opens the bridge page on the old origin as a top-level popup —
 * never a hidden iframe, whose storage would be partitioned and could
 * silently read empty — and the user consents again there before anything
 * is sent. The payload is accepted only from the exact old origin with
 * the one-shot nonce (see _lib/migration-bridge.ts). Existing apex saves
 * are never silently overwritten: the user chooses merge / replace /
 * cancel, and merge/replace back up the current apex entries first.
 * Fallback for popup blockers and in-app webviews: the existing JSON
 * backup export/import in Settings.
 */
import { useEffect, useRef, useState } from 'react';
import {
  BRIDGE_PATH,
  MIGRATED_FLAG_KEY,
  MSG_REQUEST,
  OLD_ORIGIN,
  applyEntries,
  collectEntries,
  makeNonce,
  mergeEntries,
  planApply,
  validatePayload,
} from '../_lib/migration-bridge';

type State =
  | { kind: 'hidden' }
  | { kind: 'idle' }
  | { kind: 'waiting' }
  | { kind: 'blocked' }
  | { kind: 'ask'; incoming: Record<string, string>; existing: Record<string, string> }
  | { kind: 'done'; message: string }
  | { kind: 'error'; message: string };

const DISMISS_KEY = 'invoice-migration-banner-dismissed';

export function MigrationImportBanner() {
  const [state, setState] = useState<State>({ kind: 'hidden' });
  const nonceRef = useRef<string>('');
  const popupRef = useRef<Window | null>(null);

  useEffect(() => {
    // Only the apex can receive the payload (exact-origin check), and
    // only until the user has migrated once.
    if (window.location.hostname !== 'freeqrcode.tools') return;
    if (window.localStorage.getItem(MIGRATED_FLAG_KEY)) return;
    if (window.sessionStorage.getItem(DISMISS_KEY)) return;
    setState({ kind: 'idle' });

    const onMessage = (event: MessageEvent) => {
      const payload = validatePayload(event, nonceRef.current);
      if (!payload) return;
      nonceRef.current = ''; // one-shot: a second payload is ignored
      popupRef.current?.close();
      const existing = collectEntries(window.localStorage);
      const plan = planApply(payload.entries, existing);
      if (plan.action === 'nothing') {
        window.localStorage.setItem(MIGRATED_FLAG_KEY, new Date().toISOString());
        setState({
          kind: 'done',
          message:
            'No saved invoices were found on the old address in this browser, so there was nothing to move.',
        });
      } else if (plan.action === 'write') {
        applyEntries(window.localStorage, plan.entries);
        setState({
          kind: 'done',
          message: 'Your saved invoices are here. Reloading so they appear below…',
        });
        window.setTimeout(() => window.location.reload(), 900);
      } else {
        setState({ kind: 'ask', incoming: payload.entries, existing });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  function start() {
    const nonce = makeNonce();
    nonceRef.current = nonce;
    const popup = window.open(
      `${OLD_ORIGIN}${BRIDGE_PATH}#nonce=${nonce}`,
      'invoice-migration-bridge',
      'popup,width=560,height=640'
    );
    if (!popup) {
      setState({ kind: 'blocked' });
      return;
    }
    popupRef.current = popup;
    setState({ kind: 'waiting' });
    // Also hand the nonce over by postMessage once the bridge has had a
    // moment to load; the bridge validates the exact apex origin. The
    // URL fragment already carries it, so this is belt-and-braces.
    window.setTimeout(() => {
      popup.postMessage({ type: MSG_REQUEST, nonce }, OLD_ORIGIN);
    }, 600);
  }

  function finish(entries: Record<string, string>, existing: Record<string, string>) {
    applyEntries(window.localStorage, entries, existing);
    setState({
      kind: 'done',
      message: 'Your saved invoices are here. Reloading so they appear below…',
    });
    window.setTimeout(() => window.location.reload(), 900);
  }

  function dismiss() {
    window.sessionStorage.setItem(DISMISS_KEY, '1');
    setState({ kind: 'hidden' });
  }

  if (state.kind === 'hidden') return null;

  return (
    <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <h2 className="font-semibold">Used the invoice generator at its old address?</h2>
      {state.kind === 'done' ? (
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{state.message}</p>
      ) : state.kind === 'ask' ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            You already have saved invoices here, and the old address has saves too. Merge keeps
            both (nothing is deleted), replace swaps in the old saves, and either way your current
            saves are backed up in this browser first.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => finish(mergeEntries(state.incoming, state.existing), state.existing)}
              className="rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Merge both
            </button>
            <button
              type="button"
              onClick={() => finish(state.incoming, state.existing)}
              className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold hover:bg-muted transition-colors"
            >
              Replace with old saves
            </button>
            <button
              type="button"
              onClick={() => setState({ kind: 'idle' })}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            The invoice generator moved to this address. Your saved profile, clients and invoices
            live only in your browser, on the old address — bring them over in one click. Nothing is
            uploaded to a server, and your old saves stay where they are too.
          </p>
          {state.kind === 'blocked' && (
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Your browser blocked the popup. Allow popups for this site and try again — or use the
              backup route: on the old address open Settings → Export backup, then here open
              Settings → Import backup and choose that file.
            </p>
          )}
          {state.kind === 'error' && (
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{state.message}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={start}
              disabled={state.kind === 'waiting'}
              className="rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {state.kind === 'waiting'
                ? 'Waiting for the old-address window…'
                : 'Bring my saved invoices from the old address'}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              Not now
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
            Popup blocked or using an in-app browser? On the old address: Settings → Export backup.
            Here: Settings → Import backup.
          </p>
        </>
      )}
    </div>
  );
}
