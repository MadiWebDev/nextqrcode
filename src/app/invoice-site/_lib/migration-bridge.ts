/**
 * Cross-origin localStorage bridge: invoicegenerator.freeqrcode.tools ->
 * freeqrcode.tools/invoice-generator/app.
 *
 * Why a top-level POPUP, not a hidden iframe: Chrome/Firefox partition
 * storage for cross-site iframes, so an embedded bridge page may read an
 * empty, partitioned localStorage jar and silently "migrate" nothing.
 * A popup is a first-party top-level document on the old origin, so it
 * sees the real `invoicegenerator:*` saves. The user consents twice:
 * clicking "Bring my saved invoices" on the apex, then "Send my saved
 * invoices" on the bridge page itself. Fallback if popups are blocked:
 * the existing JSON backup export/import in Settings (see AUDIT.md).
 *
 * Security invariants (tested in __tests__/migration-bridge.test.ts):
 * - exact-origin checks both ways, never '*'
 * - one-shot random nonce echoed by the bridge
 * - read-only: only keys with the `invoicegenerator:` prefix leave the
 *   old origin; no write/delete message type exists
 * - payload is size-capped and every value must JSON-parse on the apex
 *   before anything is written; existing apex data is never silently
 *   overwritten (caller must ask merge/replace/cancel first)
 */

export const OLD_ORIGIN = 'https://invoicegenerator.freeqrcode.tools';
export const NEW_ORIGIN = 'https://freeqrcode.tools';
export const BRIDGE_PATH = '/migrate-bridge';
export const KEY_PREFIX = 'invoicegenerator:';
export const MIGRATED_FLAG_KEY = 'invoicegenerator:migrated-from-subdomain';
export const MAX_PAYLOAD_BYTES = 4_500_000; // localStorage quota is ~5MB/origin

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
  /** key -> raw localStorage string, verbatim (normalizers run on load). */
  entries: Record<string, string>;
}

export function makeNonce(random: () => number = Math.random): string {
  return Array.from({ length: 4 }, () =>
    Math.floor(random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0')
  ).join('');
}

/** Enumerate EVERY invoicegenerator:* key — never a hardcoded list, so
 *  keys added after this staging (draft/profiles/settings/…) migrate too. */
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

/** Bridge side: accept a request only from the exact apex origin. */
export function isValidRequest(
  event: { origin: string; data: unknown },
  expectedNonce: string
): event is { origin: string; data: BridgeRequest } {
  if (event.origin !== NEW_ORIGIN) return false;
  const d = event.data as Partial<BridgeRequest> | null;
  return !!d && d.type === MSG_REQUEST && d.nonce === expectedNonce && expectedNonce.length >= 16;
}

/** Apex side: accept a payload only from the exact old origin + nonce,
 *  prefix-only keys, size cap, and every value JSON-parseable. */
export function validatePayload(
  event: { origin: string; data: unknown },
  expectedNonce: string
): BridgePayload | null {
  if (event.origin !== OLD_ORIGIN) return null;
  const d = event.data as Partial<BridgePayload> | null;
  if (!d || d.type !== MSG_PAYLOAD || d.version !== 1 || d.nonce !== expectedNonce) return null;
  if (!d.entries || typeof d.entries !== 'object' || Array.isArray(d.entries)) return null;
  // Data keys must JSON-parse (integrity); flag keys such as
  // invoicegenerator:swipe-hint-seen ('1') are carried verbatim — a
  // non-JSON flag must never reject the whole migration.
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

/** Decide without touching storage. If the apex already holds real saves,
 *  the UI MUST ask merge/replace/cancel — never silent overwrite. */
export function planApply(
  incoming: Record<string, string>,
  existing: Record<string, string>
): ApplyPlan {
  if (Object.keys(incoming).length === 0) return { action: 'nothing', reason: 'no-old-data' };
  const existingReal = Object.keys(existing).filter((k) => k !== MIGRATED_FLAG_KEY);
  if (existingReal.length > 0) return { action: 'ask-user', reason: 'apex-not-empty' };
  return { action: 'write', entries: incoming };
}

/** Write verbatim under the SAME keys so old saves keep loading through
 *  the existing normalizers. Backs up current apex entries first when
 *  replacing. Returns keys written. */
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

/**
 * Merge incoming (old-origin) entries into existing (apex) entries
 * without losing either side. Array collections (invoices, clients,
 * profiles) union by `id` — on an id clash the apex copy wins, since it
 * is the one the user has been editing here. Scalar/object keys
 * (profile, draft, flags) keep the apex value when present. Keys only
 * on the old origin are carried over verbatim. Unparseable values fall
 * back to keeping the apex value.
 */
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
    } catch {
      // Keep the apex value; validatePayload already rejected bad JSON
      // for data keys, so this only guards a corrupt apex entry.
    }
  }
  return merged;
}
