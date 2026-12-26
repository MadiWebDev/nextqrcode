/**
 * Phase 4 — scan-verified download logic.
 * Uses the real jsQR decoder against rasterized QR modules (same rasterizer
 * approach as roundtrip.test.ts) plus injected decoders for failure paths.
 */
import { describe, expect, it } from 'vitest';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import {
  comparePayload,
  verifyLabel,
  verifyPixels,
  type QrDecoder,
} from '@/lib/qr/verify-download';

function rasterize(payload: string, scale = 8, quiet = 4) {
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const modules = qr.modules.size;
  const px = (modules + quiet * 2) * scale;
  const data = new Uint8ClampedArray(px * px * 4).fill(255);
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (!qr.modules.get(r, c)) continue;
      for (let y = 0; y < scale; y++) {
        for (let x = 0; x < scale; x++) {
          const idx = ((r + quiet) * scale + y) * px * 4 + ((c + quiet) * scale + x) * 4;
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
        }
      }
    }
  }
  return { data, size: px };
}

const realDecoder: QrDecoder = (data, w, h) => jsQR(data, w, h);

describe('comparePayload', () => {
  it('passes on exact match', () => {
    expect(comparePayload('https://example.com', 'https://example.com').status).toBe('pass');
  });
  it('reports mismatch when decoded content differs', () => {
    const r = comparePayload('https://example.com', 'https://evil.example');
    expect(r.status).toBe('mismatch');
    expect(r.decoded).toBe('https://evil.example');
  });
  it('reports undecodable when nothing decoded', () => {
    expect(comparePayload('x', null)).toEqual({
      status: 'undecodable',
      decoded: null,
      expected: 'x',
    });
  });
  it('is byte-exact: trailing space is a mismatch, not a pass', () => {
    expect(comparePayload('hello', 'hello ').status).toBe('mismatch');
  });
});

describe('verifyPixels with real jsQR decode', () => {
  it('passes for a correctly rendered URL payload', async () => {
    const payload = 'https://freeqrcode.tools/';
    const { data, size } = rasterize(payload);
    const r = await verifyPixels(data, size, size, payload, realDecoder);
    expect(r.status).toBe('pass');
    expect(r.decoded).toBe(payload);
  });

  it('passes for a WiFi payload with escaped characters', async () => {
    const payload = 'WIFI:T:WPA;S:My\\;Net;P:p\\,ass;;';
    const { data, size } = rasterize(payload);
    expect((await verifyPixels(data, size, size, payload, realDecoder)).status).toBe('pass');
  });

  it('fails as mismatch when pixels encode a different payload', async () => {
    const { data, size } = rasterize('https://example.com/other');
    const r = await verifyPixels(data, size, size, 'https://example.com/expected', realDecoder);
    expect(r.status).toBe('mismatch');
    expect(r.decoded).toBe('https://example.com/other');
  });

  it('fails as undecodable for blank pixels', async () => {
    const size = 200;
    const blank = new Uint8ClampedArray(size * size * 4).fill(255);
    const r = await verifyPixels(blank, size, size, 'anything', realDecoder);
    expect(r.status).toBe('undecodable');
  });
});

describe('verifyPixels failure handling', () => {
  it('treats a throwing decoder as undecodable, never as pass', async () => {
    const boom: QrDecoder = () => {
      throw new Error('decoder exploded');
    };
    const r = await verifyPixels(new Uint8ClampedArray(4), 1, 1, 'x', boom);
    expect(r.status).toBe('undecodable');
  });

  it('lazy-loads jsQR when no decoder is injected', async () => {
    const payload = 'lazy decoder check';
    const { data, size } = rasterize(payload);
    expect((await verifyPixels(data, size, size, payload)).status).toBe('pass');
  });
});

describe('verifyLabel', () => {
  it('gives an honest label per status', () => {
    expect(verifyLabel(comparePayload('a', 'a'))).toMatch(/passed/);
    expect(verifyLabel(comparePayload('a', 'b'))).toMatch(/failed/);
    expect(verifyLabel(comparePayload('a', null))).toMatch(/could not be decoded/);
  });
});
