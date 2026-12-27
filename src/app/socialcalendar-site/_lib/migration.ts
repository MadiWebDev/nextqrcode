import { validateBackup } from './db';
import { APEX_ORIGIN, LEGACY_ORIGIN } from './site';
import type { BackupFile } from './types';

/**
 * Cross-origin data handover for the subdomain -> path migration.
 *
 * All calendar data is origin-scoped (IndexedDB database
 * "socialcalendar" + a handful of localStorage keys), so moving from
 * socialcalendar.freeqrcode.tools to freeqrcode.tools/social-media-calendar
 * would strand it. The bridge page kept alive on the legacy origin
 * (/migrate-bridge) hands the data to the apex app over postMessage,
 * but only when ALL of these hold:
 *
 *  1. The requesting window's origin is exactly the apex origin and it
 *     is the bridge's parent window (checked on the bridge side).
 *  2. The user clicks "Share my data" inside the bridge frame itself
 *     (consent on the origin that owns the data — the apex page
 *     cannot trigger a silent read).
 *  3. The reply is posted with targetOrigin = the exact apex origin,
 *     never '*', and carries the request's one-time nonce.
 *  4. The apex side accepts a reply only from the exact legacy origin,
 *     from the iframe it created, with the nonce it generated, and
 *     re-validates the payload (backup schema + localStorage key
 *     allowlist) before importing anything.
 *
 * Media blobs travel as real Blob objects (structured clone), so no
 * base64 inflation. The file export/import fallback encodes blobs as
 * base64 instead — see backup.ts encodeBackupForJson.
 */

export const MIGRATION_PROTOCOL = 1;

export type MigrationMessage =
  | { type: 'sc-migrate:ready'; protocol: number }
  | { type: 'sc-migrate:request'; protocol: number; nonce: string }
  | { type: 'sc-migrate:data'; protocol: number; nonce: string; payload: MigrationPayload }
  | { type: 'sc-migrate:declined'; protocol: number; nonce: string }
  | { type: 'sc-migrate:error'; protocol: number; nonce: string; message: string };

export interface MigrationPayload {
  backup: BackupFile;
  localStorage: Record<string, string>;
}

/** localStorage keys the app owns (see store.tsx, LocaleProvider, Onboarding, PostEditor). */
const LOCAL_STORAGE_EXACT = new Set(['socialcalendar:active-workspace', 'socialcalendar:locale']);
const LOCAL_STORAGE_PREFIXES = ['sc-onboarding:', 'sc-sample:', 'sc-editor-draft:'];

export function isMigratableLocalStorageKey(key: string): boolean {
  return LOCAL_STORAGE_EXACT.has(key) || LOCAL_STORAGE_PREFIXES.some((p) => key.startsWith(p));
}

/** Read only the app's own keys out of a Storage-like object. */
export function collectLocalStorage(storage: {
  length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
}): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key || !isMigratableLocalStorageKey(key)) continue;
    const value = storage.getItem(key);
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

const MAX_LOCAL_STORAGE_ENTRIES = 500;
const MAX_LOCAL_STORAGE_VALUE_CHARS = 1_000_000;

/**
 * Validate an untrusted migration payload before it touches the
 * database. Returns human-readable problems; empty = valid.
 */
export function validateMigrationPayload(value: unknown): string[] {
  if (typeof value !== 'object' || value === null) return ['Payload is not an object.'];
  const v = value as Record<string, unknown>;
  const problems = validateBackup(v.backup);
  if (typeof v.localStorage !== 'object' || v.localStorage === null) {
    problems.push('Payload localStorage is missing.');
    return problems;
  }
  const entries = Object.entries(v.localStorage as Record<string, unknown>);
  if (entries.length > MAX_LOCAL_STORAGE_ENTRIES) {
    problems.push(`Too many localStorage entries (${entries.length}).`);
  }
  for (const [key, val] of entries) {
    if (!isMigratableLocalStorageKey(key)) problems.push(`Unexpected localStorage key: ${key}`);
    if (typeof val !== 'string') problems.push(`localStorage value for ${key} is not text.`);
    else if (val.length > MAX_LOCAL_STORAGE_VALUE_CHARS) {
      problems.push(`localStorage value for ${key} is too large.`);
    }
  }
  return problems;
}

/** Apply the allowlisted localStorage entries; returns how many were written. */
export function applyLocalStorage(
  entries: Record<string, string>,
  storage: { setItem(key: string, value: string): void },
): number {
  let written = 0;
  for (const [key, value] of Object.entries(entries)) {
    if (!isMigratableLocalStorageKey(key) || typeof value !== 'string') continue;
    storage.setItem(key, value);
    written++;
  }
  return written;
}

export function isMigrationMessage(value: unknown): value is MigrationMessage {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.type === 'string' &&
    v.type.startsWith('sc-migrate:') &&
    v.protocol === MIGRATION_PROTOCOL
  );
}

/**
 * Bridge side: may this window ask for the data? Exact apex origin,
 * and the sender must be our parent window.
 */
export function isTrustedRequest(
  event: { origin: string; source: unknown; data: unknown },
  parentWindow: unknown,
): event is { origin: string; source: unknown; data: Extract<MigrationMessage, { type: 'sc-migrate:request' }> } {
  return (
    event.origin === APEX_ORIGIN &&
    event.source === parentWindow &&
    isMigrationMessage(event.data) &&
    event.data.type === 'sc-migrate:request' &&
    typeof event.data.nonce === 'string' &&
    event.data.nonce.length >= 16
  );
}

/**
 * Apex side: may we accept this reply? Exact legacy origin, from the
 * iframe we created, carrying our nonce.
 */
export function isTrustedReply(
  event: { origin: string; source: unknown; data: unknown },
  bridgeWindow: unknown,
  nonce: string,
): boolean {
  return (
    event.origin === LEGACY_ORIGIN &&
    event.source === bridgeWindow &&
    isMigrationMessage(event.data) &&
    'nonce' in event.data &&
    event.data.nonce === nonce
  );
}

/** Counts shown to the user before they confirm the import. */
export function summarizePayload(payload: MigrationPayload): {
  workspaces: number;
  posts: number;
  media: number;
} {
  const count = (table: string) =>
    Array.isArray(payload.backup.data[table]) ? payload.backup.data[table].length : 0;
  return { workspaces: count('workspaces'), posts: count('posts'), media: count('media') };
}
