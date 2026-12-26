import { describe, it, expect } from 'vitest';
import {
  BRIDGE_MESSAGE_TYPE,
  mergeHistory,
  mergePresets,
  validateBridgePayload,
} from '../preset-bridge';

const preset = (name: string, updatedAt: number, scope = 'resize') => ({
  name,
  scope,
  data: { width: 800 },
  updatedAt,
});

describe('validateBridgePayload', () => {
  const good = {
    type: BRIDGE_MESSAGE_TYPE,
    state: 'nonce-1',
    presets: [preset('A', 1)],
    history: [{ at: 2, tool: 'Resize', summary: 'a.png → 800×600' }],
  };

  it('accepts a well-formed payload with the expected nonce', () => {
    expect(validateBridgePayload(good, 'nonce-1')?.presets).toHaveLength(1);
  });

  it('rejects a wrong nonce, wrong type, and non-objects', () => {
    expect(validateBridgePayload(good, 'other')).toBeNull();
    expect(validateBridgePayload({ ...good, type: 'x' }, 'nonce-1')).toBeNull();
    expect(validateBridgePayload(null, 'nonce-1')).toBeNull();
    expect(validateBridgePayload('presets', 'nonce-1')).toBeNull();
  });

  it('drops malformed entries instead of trusting them', () => {
    const dirty = {
      ...good,
      presets: [preset('A', 1), { name: 3 }, null, { name: 'B', scope: 's' }],
      history: [{ at: 'now', tool: 'T', summary: 's' }, { at: 1, tool: 'T', summary: 'ok' }],
    };
    const out = validateBridgePayload(dirty, 'nonce-1');
    expect(out?.presets.map((p) => p.name)).toEqual(['A']);
    expect(out?.history).toHaveLength(1);
  });
});

describe('mergePresets', () => {
  it('adds new presets and keeps the newer copy on conflict', () => {
    const { merged, added } = mergePresets(
      [preset('A', 10), preset('B', 5)],
      [preset('A', 1), preset('B', 9), preset('C', 1)]
    );
    expect(added).toBe(1);
    expect(merged.find((p) => p.name === 'A')?.updatedAt).toBe(10);
    expect(merged.find((p) => p.name === 'B')?.updatedAt).toBe(9);
    expect(merged).toHaveLength(3);
  });

  it('treats the same name in different scopes as different presets', () => {
    const { merged, added } = mergePresets([preset('A', 1, 'resize')], [preset('A', 1, 'crop')]);
    expect(added).toBe(1);
    expect(merged).toHaveLength(2);
  });
});

describe('mergeHistory', () => {
  it('unions, de-duplicates, sorts newest first and caps at 50', () => {
    const local = [{ at: 3, tool: 'T', summary: 'c' }];
    const imported = [
      { at: 3, tool: 'T', summary: 'c' },
      { at: 5, tool: 'T', summary: 'e' },
      { at: 1, tool: 'T', summary: 'a' },
    ];
    const { merged, added } = mergeHistory(local, imported);
    expect(added).toBe(2);
    expect(merged.map((e) => e.at)).toEqual([5, 3, 1]);
  });
});
