'use client';

/**
 * Bridge consent page — served ONLY on invoicegenerator.freeqrcode.tools
 * at /migrate-bridge (the proxy exempts this path from the 301 to apex
 * and sends X-Robots-Tag: noindex, Cache-Control: no-store and
 * frame-ancestors 'none'). Opened as a top-level popup from
 * freeqrcode.tools/invoice-generator/app so it reads the REAL first-party
 * localStorage (an embedded iframe would get partitioned storage and see
 * nothing). Read-only: it sends invoicegenerator:* entries to the exact
 * apex origin after the user clicks, and deletes nothing.
 */
import { useEffect, useState } from 'react';
import { NEW_ORIGIN, MSG_PAYLOAD, collectEntries, isValidRequest } from '../_lib/migration-bridge';

export function BridgeClient() {
  const [nonce, setNonce] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get('nonce') ?? '';
    setNonce(fromHash);
    setCount(Object.keys(collectEntries(window.localStorage)).length);
    // Also accept the nonce via postMessage request from the opener,
    // validated against the exact apex origin.
    const onMessage = (event: MessageEvent) => {
      if (isValidRequest(event, fromHash)) setNonce(event.data.nonce);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  function send() {
    if (!nonce || !window.opener) return;
    const entries = collectEntries(window.localStorage);
    // Exact targetOrigin — never '*'. Payload contains invoice data.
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
