'use client';

/**
 * Receiver half of the migration bridge, shown in the apex workspace
 * (/resume-builder/app) when this origin has no resumes yet. Opens the
 * old-origin bridge popup, verifies origin + nonce on every message,
 * imports with merge-by-id, and acks. Fallback: backup file import
 * already in the workspace. See _lib/migration-bridge.ts.
 */
import { useEffect, useRef, useState } from 'react';
import { getStore } from '../_lib/db';
import {
  BRIDGE_PATH,
  OLD_ORIGIN,
  acceptPayload,
  importBridgePayload,
  isBridgeMessage,
} from '../_lib/migration-bridge';

export function MigrationImport({ onImported }: { onImported: () => void }) {
  const [status, setStatus] = useState('');
  const nonceRef = useRef<string>('');
  const popupRef = useRef<Window | null>(null);

  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      if (event.origin !== OLD_ORIGIN || !isBridgeMessage(event.data)) return;
      if (event.data.type === 'rb-migrate-ready') {
        popupRef.current?.postMessage(
          { type: 'rb-migrate-request', nonce: nonceRef.current },
          OLD_ORIGIN,
        );
        return;
      }
      const payload = acceptPayload(event.origin, event.data, nonceRef.current);
      if (!payload) return;
      try {
        const store = await getStore();
        const result = await importBridgePayload(store, payload);
        popupRef.current?.postMessage(
          { type: 'rb-migrate-ack', nonce: nonceRef.current, resumes: result.resumes },
          OLD_ORIGIN,
        );
        setStatus(
          `Moved ${result.resumes} resume(s) from the old address` +
            (result.copies ? ` (${result.copies} kept as copies to avoid overwriting).` : '.'),
        );
        onImported();
      } catch {
        setStatus('The move failed — try the backup export/import instead.');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onImported]);

  const start = () => {
    nonceRef.current = crypto.randomUUID() + crypto.randomUUID();
    popupRef.current = window.open(
      `${OLD_ORIGIN}${BRIDGE_PATH}`,
      'rb-migrate',
      'popup,width=520,height=640',
    );
    if (!popupRef.current) {
      setStatus('Popup blocked — allow popups for this site, or use backup export/import.');
    }
  };

  if (typeof window !== 'undefined' && window.location.origin !== 'https://freeqrcode.tools') {
    return null;
  }
  return (
    <section className="rounded-lg border p-4" aria-label="Move resumes from the old address">
      <h2 className="font-semibold">Resumes saved on the old address?</h2>
      <p className="mt-1 text-sm">
        Resume Builder moved from resumebuilder.freeqrcode.tools. Bring your saved
        resumes across — they stay on this device.
      </p>
      <button type="button" onClick={start} className="mt-3 min-h-11 rounded-md bg-primary px-4 text-primary-foreground">
        Move my saved resumes
      </button>
      {status && <p className="mt-2 text-sm" role="status">{status}</p>}
    </section>
  );
}
