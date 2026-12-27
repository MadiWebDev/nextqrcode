'use client';

/**
 * Sender half of the migration bridge. Served ONLY meaningfully on
 * resumebuilder.freeqrcode.tools/migrate-bridge (exempt from the
 * Phase-B 301). Shows what is stored here, waits for the user's
 * explicit click, then postMessages the payload to the verified apex
 * origin. Nothing is sent on load. See _lib/migration-bridge.ts.
 */
import { useEffect, useState } from 'react';
import { getStore } from '../_lib/db';
import {
  NEW_ORIGIN,
  acceptRequest,
  buildBridgePayload,
  isBridgeMessage,
  type BridgePayload,
} from '../_lib/migration-bridge';

type Phase = 'waiting' | 'ready' | 'sending' | 'done' | 'error';

export function MigrationBridge() {
  const [phase, setPhase] = useState<Phase>('waiting');
  const [nonce, setNonce] = useState<string | null>(null);
  const [payload, setPayload] = useState<BridgePayload | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.location.origin !== 'https://resumebuilder.freeqrcode.tools') {
      setPhase('error');
      setError('This page only works on the old Resume Builder address.');
      return;
    }
    const onMessage = async (event: MessageEvent) => {
      const accepted = acceptRequest(event.origin, event.data);
      if (accepted) {
        try {
          const store = await getStore();
          const built = await buildBridgePayload(
            store as Parameters<typeof buildBridgePayload>[0],
          );
          setNonce(accepted);
          setPayload(built);
          setPhase('ready');
        } catch {
          setPhase('error');
          setError('Could not read the resumes saved in this browser.');
        }
        return;
      }
      if (
        event.origin === NEW_ORIGIN &&
        isBridgeMessage(event.data) &&
        event.data.type === 'rb-migrate-ack'
      ) {
        setPhase('done');
      }
    };
    window.addEventListener('message', onMessage);
    // Announce to the opener at the apex origin ONLY.
    window.opener?.postMessage({ type: 'rb-migrate-ready' }, NEW_ORIGIN);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const send = () => {
    if (!payload || !nonce || !window.opener) return;
    setPhase('sending');
    window.opener.postMessage(
      { type: 'rb-migrate-payload', nonce, payload },
      NEW_ORIGIN,
    );
  };

  const deleteOld = async () => {
    const store = await getStore();
    await store.wipeAll();
    setPayload(null);
    setPhase('done');
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Move your saved resumes</h1>
      <p className="mt-3">
        Resume Builder has moved to freeqrcode.tools/resume-builder. Your
        resumes are saved in this browser under the old address, so they
        need your permission to move. Nothing leaves this device.
      </p>
      {phase === 'waiting' && <p className="mt-4">Waiting for the new site…</p>}
      {phase === 'ready' && payload && (
        <>
          <p className="mt-4">
            Found {payload.resumes.length} resume(s), {payload.coverLetters.length}{' '}
            cover letter(s) and {payload.trackerItems.length} tracker item(s) saved
            here.
          </p>
          <button type="button" onClick={send} className="mt-4 min-h-11 rounded-md bg-primary px-4 text-primary-foreground">
            Send my resumes to freeqrcode.tools
          </button>
          <p className="mt-2 text-sm">Closing this window cancels — nothing is sent.</p>
        </>
      )}
      {phase === 'sending' && <p className="mt-4">Sending…</p>}
      {phase === 'done' && (
        <>
          <p className="mt-4">Done — your resumes are now on the new address.</p>
          {payload && (
            <button type="button" onClick={deleteOld} className="mt-4 min-h-11 rounded-md border px-4">
              Delete the old copy from this browser
            </button>
          )}
        </>
      )}
      {phase === 'error' && <p className="mt-4" role="alert">{error}</p>}
    </main>
  );
}
