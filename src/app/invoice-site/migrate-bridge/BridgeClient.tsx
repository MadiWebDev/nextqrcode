'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { NEW_ORIGIN, MSG_PAYLOAD, collectEntries, isValidRequest } from '../_lib/migration-bridge';

const emptySubscribe = () => () => {};

export function BridgeClient() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [overrideNonce, setOverrideNonce] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const nonce =
    overrideNonce ??
    (isClient ? (new URLSearchParams(window.location.hash.slice(1)).get('nonce') ?? '') : null);
  const count = isClient ? Object.keys(collectEntries(window.localStorage)).length : null;

  useEffect(() => {
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get('nonce') ?? '';
    const onMessage = (event: MessageEvent) => {
      if (isValidRequest(event, fromHash)) setOverrideNonce(event.data.nonce);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  function send() {
    if (!nonce || !window.opener) return;
    const entries = collectEntries(window.localStorage);
    window.opener.postMessage({ type: MSG_PAYLOAD, nonce, version: 1, entries }, NEW_ORIGIN);
    setSent(true);
  }

  return (
    <main style={{ maxWidth: 520, margin: '10vh auto', padding: 24, fontFamily: 'system-ui' }}>
      <h1>Move your saved invoices</h1>
      <p>
        The invoice generator has moved to freeqrcode.tools. Your saved profile, clients and
        invoices live only in this browser, on this old address — nothing was ever uploaded to a
        server.
      </p>
      {count === null ? (
        <p>Checking this browser…</p>
      ) : count === 0 ? (
        <p>
          No saved invoice data was found in this browser, so there is nothing to move. You can
          close this window. If your invoices are in a different browser, open the new address there
          — or export a backup here (Settings → Export backup) and import it on the new address
          (Settings → Import backup).
        </p>
      ) : sent ? (
        <p>
          Sent. You can close this window and continue on freeqrcode.tools — your old data is still
          here too, untouched.
        </p>
      ) : (
        <>
          <p>
            Found saved invoice data ({count} item{count === 1 ? '' : 's'}) in this browser.
          </p>
          <button type="button" onClick={send} disabled={!nonce || nonce.length < 16}>
            Send my saved invoices to freeqrcode.tools
          </button>
          <p>
            Only your invoice-generator saves are sent, only to freeqrcode.tools, and nothing here
            is deleted.
          </p>
        </>
      )}
    </main>
  );
}
