import { describe, expect, it } from 'vitest';
import {
  OLD_ORIGIN,
  NEW_ORIGIN,
  MSG_PAYLOAD,
  MSG_REQUEST,
  MIGRATED_FLAG_KEY,
  applyEntries,
  collectEntries,
  isValidRequest,
  makeNonce,
  mergeEntries,
  planApply,
  validatePayload,
} from '../migration-bridge';

const NONCE = 'a'.repeat(32);
const entries = {
  'invoicegenerator:profile': '{"businessName":"Ayesha Khan Design Studio"}',
  'invoicegenerator:invoices': '[{"id":"1","number":"INV-0001"}]',
  'invoicegenerator:draft': '{"id":"d1"}',
};

function fakeStorage(seed: Record<string, string>) {
  const map = new Map(Object.entries(seed));
  return {
    map,
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe('collectEntries', () => {
  it('takes every invoicegenerator:* key, nothing else', () => {
    const s = fakeStorage({
      ...entries,
      'other:key': 'x',
      theme: 'dark',
      [MIGRATED_FLAG_KEY]: '1',
    });
    expect(collectEntries(s)).toEqual(entries);
  });
});

describe('origin + nonce checks', () => {
  it('bridge accepts only exact apex origin + nonce', () => {
    const req = { type: MSG_REQUEST, nonce: NONCE };
    expect(isValidRequest({ origin: NEW_ORIGIN, data: req }, NONCE)).toBe(true);
    expect(
      isValidRequest({ origin: 'https://freeqrcode.tools.evil.example', data: req }, NONCE)
    ).toBe(false);
    expect(
      isValidRequest({ origin: NEW_ORIGIN, data: { ...req, nonce: 'b'.repeat(32) } }, NONCE)
    ).toBe(false);
    expect(isValidRequest({ origin: NEW_ORIGIN, data: { type: 'x', nonce: NONCE } }, NONCE)).toBe(
      false
    );
  });
  it('apex accepts only exact old origin + nonce + prefix keys + valid JSON', () => {
    const ok = { type: MSG_PAYLOAD, nonce: NONCE, version: 1, entries };
    expect(validatePayload({ origin: OLD_ORIGIN, data: ok }, NONCE)?.entries).toEqual(entries);
    expect(validatePayload({ origin: 'https://evil.example', data: ok }, NONCE)).toBeNull();
    expect(validatePayload({ origin: OLD_ORIGIN, data: { ...ok, nonce: 'x' } }, NONCE)).toBeNull();
    expect(
      validatePayload({ origin: OLD_ORIGIN, data: { ...ok, entries: { 'evil:key': '{}' } } }, NONCE)
    ).toBeNull();
    expect(
      validatePayload(
        {
          origin: OLD_ORIGIN,
          data: { ...ok, entries: { 'invoicegenerator:invoices': 'not-json' } },
        },
        NONCE
      )
    ).toBeNull();
    // non-JSON flag keys (swipe-hint-seen) must not reject the payload
    expect(
      validatePayload(
        {
          origin: OLD_ORIGIN,
          data: { ...ok, entries: { ...entries, 'invoicegenerator:swipe-hint-seen': 'seen' } },
        },
        NONCE
      )
    ).not.toBeNull();
  });
  it('nonce is long and hex', () => {
    expect(makeNonce()).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe('planApply / applyEntries — old saves keep loading, never silent overwrite', () => {
  it('empty apex -> write verbatim under same keys + migrated flag', () => {
    const plan = planApply(entries, {});
    expect(plan.action).toBe('write');
    const s = fakeStorage({});
    if (plan.action === 'write') applyEntries(s, plan.entries);
    expect(s.map.get('invoicegenerator:invoices')).toBe(entries['invoicegenerator:invoices']);
    expect(s.map.has(MIGRATED_FLAG_KEY)).toBe(true);
  });
  it('non-empty apex -> ask user, writes nothing', () => {
    expect(planApply(entries, { 'invoicegenerator:invoices': '[]' })).toEqual({
      action: 'ask-user',
      reason: 'apex-not-empty',
    });
  });
  it('no old data -> nothing', () => {
    expect(planApply({}, {})).toEqual({ action: 'nothing', reason: 'no-old-data' });
  });
  it('replace path backs up current apex entries first', () => {
    const s = fakeStorage({ 'invoicegenerator:invoices': '[{"id":"apex"}]' });
    applyEntries(
      s,
      entries,
      { 'invoicegenerator:invoices': '[{"id":"apex"}]' },
      new Date('2026-12-26T00:00:00Z')
    );
    expect(s.map.get('invoicegenerator:pre-migration-backup-2026-12-26')).toContain('apex');
    expect(s.map.get('invoicegenerator:invoices')).toBe(entries['invoicegenerator:invoices']);
  });
});

describe('mergeEntries — neither side loses saves', () => {
  it('unions invoices/clients by id, apex wins clashes, scalars keep apex', () => {
    const incoming = {
      'invoicegenerator:invoices': '[{"id":"1","number":"OLD-1"},{"id":"2","number":"OLD-2"}]',
      'invoicegenerator:clients': '[{"id":"c1","name":"Old Client"}]',
      'invoicegenerator:profile': '{"businessName":"Old Co"}',
      'invoicegenerator:draft': '{"id":"old-draft"}',
    };
    const existing = {
      'invoicegenerator:invoices': '[{"id":"2","number":"APEX-2"},{"id":"3","number":"APEX-3"}]',
      'invoicegenerator:profile': '{"businessName":"Apex Co"}',
    };
    const merged = mergeEntries(incoming, existing);
    expect(
      JSON.parse(merged['invoicegenerator:invoices']).map((i: { number: string }) => i.number)
    ).toEqual(['APEX-2', 'APEX-3', 'OLD-1']);
    expect(JSON.parse(merged['invoicegenerator:clients'])).toHaveLength(1);
    expect(JSON.parse(merged['invoicegenerator:profile']).businessName).toBe('Apex Co');
    expect(merged['invoicegenerator:draft']).toBe('{"id":"old-draft"}');
  });

  it('carries old-only keys verbatim when apex is empty', () => {
    expect(mergeEntries(entries, {})).toEqual(entries);
  });
});
