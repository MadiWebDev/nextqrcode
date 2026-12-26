/**
 * Preset/history bridge for the subdomain → apex-path migration.
 *
 * Presets and history live in origin-scoped localStorage, so moving from
 * imageresizer.freeqrcode.tools to freeqrcode.tools/image-resizer would
 * strand them. The bridge is a user-consented, origin-checked postMessage
 * hand-off:
 *
 *   1. On the apex, PresetImportBanner offers the import. Clicking it is
 *      the user's consent to start; it opens a popup on the legacy origin
 *      (/preset-bridge?state=<nonce>).
 *   2. The bridge page (legacy origin, the only page still served there)
 *      shows what it found and asks again — Allow / Not now. Nothing is
 *      sent before Allow is clicked on that origin.
 *   3. On Allow it postMessages the payload to window.opener with the
 *      exact targetOrigin APEX_ORIGIN (never '*'), echoing the nonce.
 *   4. The apex listener accepts only messages whose origin is exactly
 *      LEGACY_ORIGIN, whose nonce matches the popup it opened, and whose
 *      payload passes validateBridgePayload; it then merges (never
 *      overwrites newer local data) and writes the merged stores.
 *
 * Payloads are CONFIG/TEXT ONLY (the same shapes presets.ts/history.ts
 * already store) — no image data ever crosses origins. This module is
 * pure (no window access) so the validation/merge rules are unit-tested.
 */
import type { StoredPreset } from './presets';
import type { HistoryEntry } from './history';

export const BRIDGE_MESSAGE_TYPE = 'imageresizer:preset-bridge:v1';
export const BRIDGE_DONE_KEY = 'imageresizer:bridge:v1';
const MAX_PRESETS = 500;
const MAX_HISTORY = 50;
const MAX_NAME = 200;
const MAX_SUMMARY = 500;

export interface BridgePayload {
  type: typeof BRIDGE_MESSAGE_TYPE;
  state: string;
  presets: StoredPreset[];
  history: HistoryEntry[];
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function validPreset(v: unknown): v is StoredPreset {
  return (
    isRecord(v) &&
    typeof v.name === 'string' &&
    v.name.length > 0 &&
    v.name.length <= MAX_NAME &&
    typeof v.scope === 'string' &&
    v.scope.length > 0 &&
    v.scope.length <= MAX_NAME &&
    'data' in v &&
    typeof v.updatedAt === 'number' &&
    Number.isFinite(v.updatedAt)
  );
}

function validHistory(v: unknown): v is HistoryEntry {
  return (
    isRecord(v) &&
    typeof v.at === 'number' &&
    Number.isFinite(v.at) &&
    typeof v.tool === 'string' &&
    v.tool.length <= MAX_NAME &&
    typeof v.summary === 'string' &&
    v.summary.length <= MAX_SUMMARY
  );
}

/**
 * Validate an untrusted postMessage payload. Returns a clean payload with
 * only well-formed entries (capped), or null if the envelope is wrong.
 */
export function validateBridgePayload(
  raw: unknown,
  expectedState: string
): BridgePayload | null {
  if (!isRecord(raw)) return null;
  if (raw.type !== BRIDGE_MESSAGE_TYPE) return null;
  if (typeof raw.state !== 'string' || raw.state !== expectedState) return null;
  if (!Array.isArray(raw.presets) || !Array.isArray(raw.history)) return null;
  return {
    type: BRIDGE_MESSAGE_TYPE,
    state: raw.state,
    presets: raw.presets.filter(validPreset).slice(0, MAX_PRESETS),
    history: raw.history.filter(validHistory).slice(0, MAX_HISTORY),
  };
}

/**
 * Merge imported presets into the local store. Identity is (scope, name);
 * on conflict the newer updatedAt wins, so importing can never clobber a
 * preset the user already re-saved on the apex.
 */
export function mergePresets(
  local: StoredPreset[],
  imported: StoredPreset[]
): { merged: StoredPreset[]; added: number } {
  const byKey = new Map<string, StoredPreset>();
  for (const p of local) byKey.set(`${p.scope}\u0000${p.name}`, p);
  let added = 0;
  for (const p of imported) {
    const key = `${p.scope}\u0000${p.name}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, p);
      added += 1;
    } else if (p.updatedAt > existing.updatedAt) {
      byKey.set(key, p);
    }
  }
  return { merged: [...byKey.values()], added };
}

/** Merge history logs: union, de-duplicated, newest first, capped. */
export function mergeHistory(
  local: HistoryEntry[],
  imported: HistoryEntry[]
): { merged: HistoryEntry[]; added: number } {
  const seen = new Set(local.map((e) => `${e.at}\u0000${e.tool}\u0000${e.summary}`));
  const merged = [...local];
  let added = 0;
  for (const e of imported) {
    const key = `${e.at}\u0000${e.tool}\u0000${e.summary}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(e);
      added += 1;
    }
  }
  merged.sort((a, b) => b.at - a.at);
  return { merged: merged.slice(0, MAX_HISTORY), added };
}
