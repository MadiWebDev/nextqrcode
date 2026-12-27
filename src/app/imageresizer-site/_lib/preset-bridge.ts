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

export function validateBridgePayload(raw: unknown, expectedState: string): BridgePayload | null {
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
