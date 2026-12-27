export const OLD_ORIGIN = 'https://invoicegenerator.freeqrcode.tools';
export const NEW_ORIGIN = 'https://freeqrcode.tools';
export const BRIDGE_PATH = '/migrate-bridge';
export const KEY_PREFIX = 'invoicegenerator:';
export const MIGRATED_FLAG_KEY = 'invoicegenerator:migrated-from-subdomain';
export const MAX_PAYLOAD_BYTES = 4_500_000;

export const MSG_REQUEST = 'invoice-migration:request';
export const MSG_PAYLOAD = 'invoice-migration:payload';

export interface BridgeRequest {
  type: typeof MSG_REQUEST;
  nonce: string;
}

export interface BridgePayload {
  type: typeof MSG_PAYLOAD;
  nonce: string;
  version: 1;
  entries: Record<string, string>;
}

export function makeNonce(random: () => number = Math.random): string {
  return Array.from({ length: 4 }, () =>
    Math.floor(random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0')
  ).join('');
}

export function collectEntries(
  storage: Pick<Storage, 'length' | 'key' | 'getItem'>
): Record<string, string> {
  const entries: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !key.startsWith(KEY_PREFIX)) continue;
    if (key === MIGRATED_FLAG_KEY) continue;
    const value = storage.getItem(key);
    if (value !== null) entries[key] = value;
  }
  return entries;
}

export function payloadBytes(entries: Record<string, string>): number {
  return new TextEncoder().encode(JSON.stringify(entries)).length;
}

export function isValidRequest(
  event: { origin: string; data: unknown },
  expectedNonce: string
): event is { origin: string; data: BridgeRequest } {
  if (event.origin !== NEW_ORIGIN) return false;
  const d = event.data as Partial<BridgeRequest> | null;
  return !!d && d.type === MSG_REQUEST && d.nonce === expectedNonce && expectedNonce.length >= 16;
}

export function validatePayload(
  event: { origin: string; data: unknown },
  expectedNonce: string
): BridgePayload | null {
  if (event.origin !== OLD_ORIGIN) return null;
  const d = event.data as Partial<BridgePayload> | null;
  if (!d || d.type !== MSG_PAYLOAD || d.version !== 1 || d.nonce !== expectedNonce) return null;
  if (!d.entries || typeof d.entries !== 'object' || Array.isArray(d.entries)) return null;
  const DATA_KEYS = new Set(['profile', 'profiles', 'clients', 'invoices', 'draft']);
  for (const [key, value] of Object.entries(d.entries)) {
    if (!key.startsWith(KEY_PREFIX) || typeof value !== 'string') return null;
    if (DATA_KEYS.has(key.slice(KEY_PREFIX.length))) {
      try {
        JSON.parse(value);
      } catch {
        return null;
      }
    }
  }
  if (payloadBytes(d.entries) > MAX_PAYLOAD_BYTES) return null;
  return d as BridgePayload;
}

export type ApplyPlan =
  | { action: 'write'; entries: Record<string, string> }
  | { action: 'ask-user'; reason: 'apex-not-empty' }
  | { action: 'nothing'; reason: 'no-old-data' };

export function planApply(
  incoming: Record<string, string>,
  existing: Record<string, string>
): ApplyPlan {
  if (Object.keys(incoming).length === 0) return { action: 'nothing', reason: 'no-old-data' };
  const existingReal = Object.keys(existing).filter((k) => k !== MIGRATED_FLAG_KEY);
  if (existingReal.length > 0) return { action: 'ask-user', reason: 'apex-not-empty' };
  return { action: 'write', entries: incoming };
}

export function applyEntries(
  storage: Pick<Storage, 'setItem'>,
  entries: Record<string, string>,
  backupOf?: Record<string, string>,
  now: Date = new Date()
): string[] {
  if (backupOf && Object.keys(backupOf).length > 0) {
    storage.setItem(
      `${KEY_PREFIX}pre-migration-backup-${now.toISOString().slice(0, 10)}`,
      JSON.stringify(backupOf)
    );
  }
  const written: string[] = [];
  for (const [key, value] of Object.entries(entries)) {
    storage.setItem(key, value);
    written.push(key);
  }
  storage.setItem(MIGRATED_FLAG_KEY, now.toISOString());
  return written;
}

const ARRAY_KEYS = new Set(['invoices', 'clients', 'profiles']);

export function mergeEntries(
  incoming: Record<string, string>,
  existing: Record<string, string>
): Record<string, string> {
  const merged: Record<string, string> = { ...existing };
  for (const [key, value] of Object.entries(incoming)) {
    const current = merged[key];
    if (current === undefined) {
      merged[key] = value;
      continue;
    }
    if (!ARRAY_KEYS.has(key.slice(KEY_PREFIX.length))) continue;
    try {
      const incomingArr = JSON.parse(value) as unknown;
      const existingArr = JSON.parse(current) as unknown;
      if (!Array.isArray(incomingArr) || !Array.isArray(existingArr)) continue;
      const seen = new Set(
        existingArr.map((item) =>
          item && typeof item === 'object' && 'id' in item
            ? String((item as { id: unknown }).id)
            : JSON.stringify(item)
        )
      );
      const additions = incomingArr.filter((item) => {
        const id =
          item && typeof item === 'object' && 'id' in item
            ? String((item as { id: unknown }).id)
            : JSON.stringify(item);
        return !seen.has(id);
      });
      if (additions.length > 0) {
        merged[key] = JSON.stringify([...existingArr, ...additions]);
      }
    } catch {}
  }
  return merged;
}
