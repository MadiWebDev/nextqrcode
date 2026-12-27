import { describe, it, expect } from 'vitest';
import {
  NEW_ORIGIN,
  OLD_ORIGIN,
  acceptPayload,
  acceptRequest,
  validatePayload,
} from '../migration-bridge';

const NONCE = 'test-nonce-0123456789abcdef';
const emptyPayload = {
  format: 'resumebuilder-backup',
  version: 1,
  exportedAt: new Date().toISOString(),
  resumes: [],
  coverLetters: [],
  trackerItems: [],
  photos: [],
  snapshots: [],
  settings: [],
};

describe('bridge origin + nonce gates', () => {
  it('sender accepts a request only from the exact apex origin', () => {
    expect(acceptRequest(NEW_ORIGIN, { type: 'rb-migrate-request', nonce: NONCE })).toBe(NONCE);
    expect(acceptRequest('https://evil.example', { type: 'rb-migrate-request', nonce: NONCE })).toBeNull();
    expect(acceptRequest('https://freeqrcode.tools.evil.example', { type: 'rb-migrate-request', nonce: NONCE })).toBeNull();
    expect(acceptRequest(OLD_ORIGIN, { type: 'rb-migrate-request', nonce: NONCE })).toBeNull();
  });
  it('sender rejects short/missing nonces and wrong types', () => {
    expect(acceptRequest(NEW_ORIGIN, { type: 'rb-migrate-request', nonce: 'short' })).toBeNull();
    expect(acceptRequest(NEW_ORIGIN, { type: 'rb-migrate-payload', nonce: NONCE })).toBeNull();
    expect(acceptRequest(NEW_ORIGIN, null)).toBeNull();
  });
  it('receiver accepts a payload only from the exact old origin + nonce', () => {
    const msg = { type: 'rb-migrate-payload', nonce: NONCE, payload: emptyPayload };
    expect(acceptPayload(OLD_ORIGIN, msg, NONCE)).not.toBeNull();
    expect(acceptPayload(NEW_ORIGIN, msg, NONCE)).toBeNull();
    expect(acceptPayload('https://resumebuilder.freeqrcode.tools.evil.example', msg, NONCE)).toBeNull();
    expect(acceptPayload(OLD_ORIGIN, msg, 'different-nonce-0123456789')).toBeNull();
  });
});

describe('payload validation', () => {
  it('accepts a well-formed empty payload and defaults arrays', () => {
    const v = validatePayload({ ...emptyPayload, snapshots: undefined });
    expect(v?.snapshots).toEqual([]);
  });
  it('rejects wrong format, non-array resumes, invalid resume docs', () => {
    expect(validatePayload({ ...emptyPayload, format: 'nope' })).toBeNull();
    expect(validatePayload({ ...emptyPayload, resumes: 'x' })).toBeNull();
    expect(validatePayload({ ...emptyPayload, resumes: [{ id: 1 }] })).toBeNull();
    expect(validatePayload(null)).toBeNull();
  });
});
