import { describe, expect, it } from 'vitest';
import { decodeBackupBlobs, encodeBackupForJson, parseBackup, remapBackupIds } from '../backup';
import {
  MIGRATION_PROTOCOL,
  applyLocalStorage,
  collectLocalStorage,
  isMigratableLocalStorageKey,
  isTrustedReply,
  isTrustedRequest,
  summarizePayload,
  validateMigrationPayload,
} from '../migration';
import { socialPath } from '../site';
import type { BackupFile } from '../types';

const backup: BackupFile = {
  app: 'socialcalendar',
  schemaVersion: 2,
  exportedAt: '2026-12-26T00:00:00.000Z',
  data: {
    workspaces: [{ id: 'ws1', name: 'Main' }],
    posts: [{ id: 'p1', workspaceId: 'ws1' }],
    media: [{ id: 'm1', workspaceId: 'ws1', blob: new Blob(['hello'], { type: 'text/plain' }) }],
  },
};

describe('socialPath', () => {
  it('prefixes subpaths and keeps the root clean', () => {
    expect(socialPath()).toBe('/social-media-calendar');
    expect(socialPath('/app')).toBe('/social-media-calendar/app');
  });
});

describe('migration payload validation', () => {
  it('accepts a valid payload', () => {
    expect(
      validateMigrationPayload({
        backup,
        localStorage: { 'socialcalendar:locale': 'en', 'sc-onboarding:ws1': '1' },
      })
    ).toEqual([]);
  });

  it('rejects non-allowlisted localStorage keys and bad backups', () => {
    const problems = validateMigrationPayload({
      backup: { app: 'other' },
      localStorage: { 'auth-token': 'secret', 'sc-editor-draft:ws1:p1': 42 },
    });
    expect(problems.length).toBeGreaterThanOrEqual(3);
  });

  it('summarizes counts for the consent preview', () => {
    expect(summarizePayload({ backup, localStorage: {} })).toEqual({
      workspaces: 1,
      posts: 1,
      media: 1,
    });
  });
});

describe('localStorage allowlist', () => {
  it('collects only app keys and applies only app keys', () => {
    const store = new Map([
      ['socialcalendar:active-workspace', 'ws1'],
      ['sc-sample:ws1', '[]'],
      ['unrelated', 'x'],
    ]);
    const collected = collectLocalStorage({
      length: store.size,
      key: (i) => [...store.keys()][i] ?? null,
      getItem: (k) => store.get(k) ?? null,
    });
    expect(Object.keys(collected).sort()).toEqual(['sc-sample:ws1', 'socialcalendar:active-workspace']);
    const written = new Map<string, string>();
    const n = applyLocalStorage(
      { ...collected, evil: 'x' },
      { setItem: (k, v) => void written.set(k, v) }
    );
    expect(n).toBe(2);
    expect(written.has('evil')).toBe(false);
    expect(isMigratableLocalStorageKey('sc-editor-draft:ws1:p1')).toBe(true);
  });
});

describe('origin + nonce checks', () => {
  const parent = {};
  const request = {
    type: 'sc-migrate:request',
    protocol: MIGRATION_PROTOCOL,
    nonce: '1234567890abcdef',
  };
  it('bridge trusts only the exact apex parent', () => {
    expect(isTrustedRequest({ origin: 'https://freeqrcode.tools', source: parent, data: request }, parent)).toBe(true);
    expect(isTrustedRequest({ origin: 'https://evil.example', source: parent, data: request }, parent)).toBe(false);
    expect(isTrustedRequest({ origin: 'https://freeqrcode.tools', source: {}, data: request }, parent)).toBe(false);
    expect(
      isTrustedRequest(
        { origin: 'https://freeqrcode.tools', source: parent, data: { ...request, nonce: 'short' } },
        parent
      )
    ).toBe(false);
  });

  it('apex trusts only the exact legacy frame with its nonce', () => {
    const frame = {};
    const reply = { type: 'sc-migrate:data', protocol: MIGRATION_PROTOCOL, nonce: 'abc', payload: {} };
    expect(isTrustedReply({ origin: 'https://socialcalendar.freeqrcode.tools', source: frame, data: reply }, frame, 'abc')).toBe(true);
    expect(isTrustedReply({ origin: 'https://socialcalendar.freeqrcode.tools.evil.example', source: frame, data: reply }, frame, 'abc')).toBe(false);
    expect(isTrustedReply({ origin: 'https://socialcalendar.freeqrcode.tools', source: frame, data: reply }, frame, 'other')).toBe(false);
    expect(isTrustedReply({ origin: 'https://socialcalendar.freeqrcode.tools', source: {}, data: reply }, frame, 'abc')).toBe(false);
  });
});

describe('backup blob encode/decode (export/import fallback)', () => {
  it('round-trips media blobs through JSON', async () => {
    const encoded = await encodeBackupForJson(backup);
    const parsed = parseBackup(JSON.stringify(encoded));
    expect(parsed.ok).toBe(true);
    const media = parsed.backup?.data.media[0] as { blob: Blob };
    expect(media.blob).toBeInstanceOf(Blob);
    expect(await media.blob.text()).toBe('hello');
    expect(media.blob.type).toBe('text/plain');
  });

  it('decode is a no-op on old backups and remap preserves blobs', () => {
    const old: BackupFile = { ...backup, data: { media: [{ id: 'm1', blob: {} }] } };
    expect(decodeBackupBlobs(old).data.media[0]).toEqual({ id: 'm1', blob: {} });
    const remapped = remapBackupIds(backup);
    const media = remapped.data.media[0] as { id: string; blob: Blob };
    expect(media.id).not.toBe('m1');
    expect(media.blob).toBeInstanceOf(Blob);
  });
});
