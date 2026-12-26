'use client';

import { useEffect, useState } from 'react';
import { APEX_ORIGIN, SITE_URL } from '../_lib/base-path';
import { BRIDGE_MESSAGE_TYPE, type BridgePayload } from '../_lib/preset-bridge';
import { listAllPresets } from '../_lib/presets';
import { listHistory } from '../_lib/history';

/**
 * Legacy-origin side of the preset/history bridge. This page is the ONLY
 * page still served on imageresizer.freeqrcode.tools (the proxy 301s
 * everything else to the apex path) because only this origin can read its
 * own localStorage. It sends nothing until the visitor clicks Allow, and
 * then only to the exact apex origin, echoing the opener's nonce.
 */
export function PresetBridgeClient() {
  const [counts, setCounts] = useState<{ presets: number; history: number } | null>(null);
  const [sent, setSent] = useState(false);
  const [hasOpener, setHasOpener] = useState(true);

  useEffect(() => {
    setCounts({ presets: listAllPresets().length, history: listHistory().length });
    setHasOpener(Boolean(window.opener));
  }, []);

  function allow() {
    const state = new URLSearchParams(window.location.search).get('state') ?? '';
    const payload: BridgePayload = {
      type: BRIDGE_MESSAGE_TYPE,
      state,
      presets: listAllPresets(),
      history: listHistory(),
    };
    // Exact target origin — never '*'.
    window.opener?.postMessage(payload, APEX_ORIGIN);
    setSent(true);
    window.setTimeout(() => window.close(), 1200);
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <h1 className="text-2xl font-bold">Bring your presets to the new address?</h1>
      <p className="mt-4 text-muted-foreground">
        Image Resizer moved to{' '}
        <a href={SITE_URL} className="text-primary underline underline-offset-2">
          freeqrcode.tools/image-resizer
        </a>
        . Your saved presets and tool history live in this browser under the old address.
      </p>
      {counts && (
        <p className="mt-4">
          Found on the old address: <strong>{counts.presets}</strong> preset
          {counts.presets === 1 ? '' : 's'} and <strong>{counts.history}</strong> history entr
          {counts.history === 1 ? 'y' : 'ies'}. These are settings and text only — no images —
          and they are copied browser-to-browser, never uploaded.
        </p>
      )}
      {!hasOpener && (
        <p className="mt-4 text-muted-foreground">
          Open this from the “Bring my presets over” button on the new address so the copy has
          somewhere to go.
        </p>
      )}
      {sent ? (
        <p role="status" className="mt-6 font-medium">
          Sent. You can close this window.
        </p>
      ) : (
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={allow}
            disabled={!hasOpener}
            className="rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground disabled:opacity-50"
          >
            Allow — copy them over
          </button>
          <button
            type="button"
            onClick={() => window.close()}
            className="rounded-lg border border-border px-5 py-2.5 font-medium"
          >
            Not now
          </button>
        </div>
      )}
    </main>
  );
}
