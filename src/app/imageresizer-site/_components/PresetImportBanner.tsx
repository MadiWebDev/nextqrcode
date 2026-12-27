'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LEGACY_ORIGIN, BRIDGE_PATH } from '../_lib/base-path';
import {
  BRIDGE_DONE_KEY,
  mergeHistory,
  mergePresets,
  validateBridgePayload,
} from '../_lib/preset-bridge';
import { listAllPresets, writeAllPresets } from '../_lib/presets';
import { listHistory, writeHistory } from '../_lib/history';

const emptySubscribe = () => () => {};

export function PresetImportBanner() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const stateRef = useRef<string | null>(null);

  const visible =
    isClient &&
    !dismissed &&
    (() => {
      try {
        if (window.location.hostname === 'imageresizer.freeqrcode.tools') return false;
        if (window.localStorage.getItem(BRIDGE_DONE_KEY)) return false;
        return true;
      } catch {
        return false;
      }
    })();

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== LEGACY_ORIGIN) return;
      if (!stateRef.current) return;
      const payload = validateBridgePayload(event.data, stateRef.current);
      if (!payload) return;
      stateRef.current = null;
      const presets = mergePresets(listAllPresets(), payload.presets);
      writeAllPresets(presets.merged);
      const history = mergeHistory(listHistory(), payload.history);
      writeHistory(history.merged);
      try {
        window.localStorage.setItem(BRIDGE_DONE_KEY, 'imported');
      } catch {}
      setStatus(
        presets.added + history.added > 0
          ? `Imported ${presets.added} preset${presets.added === 1 ? '' : 's'} and ${history.added} history entr${history.added === 1 ? 'y' : 'ies'}. Reload the page to see them in the tools.`
          : 'Nothing new to import — your presets and history are already here.'
      );
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (!visible) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(BRIDGE_DONE_KEY, 'dismissed');
    } catch {}
    setDismissed(true);
  }

  function startImport() {
    const state =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    stateRef.current = state;
    const popup = window.open(
      `${LEGACY_ORIGIN}${BRIDGE_PATH}?state=${encodeURIComponent(state)}`,
      'imageresizer-preset-bridge',
      'popup,width=520,height=640'
    );
    if (!popup) {
      stateRef.current = null;
      setStatus('Your browser blocked the popup. Allow popups for this site and try again.');
    } else {
      setStatus('A window from the old address opened — choose “Allow” there to finish.');
    }
  }

  return (
    <div className="border-b border-border bg-muted/40">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-sm sm:px-6 lg:px-8">
        <p className="min-w-0 flex-1">
          <strong>Image Resizer moved</strong> to freeqrcode.tools/image-resizer. Presets and
          history saved on the old address stay in this browser — bring them over in one click.
          Nothing is uploaded.
        </p>
        <button
          type="button"
          onClick={startImport}
          className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground"
        >
          Bring my presets over
        </button>
        <button type="button" onClick={dismiss} className="text-muted-foreground underline">
          Dismiss
        </button>
        {status && (
          <p role="status" className="w-full text-muted-foreground">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
