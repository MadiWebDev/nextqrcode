import { describe, expect, it } from 'vitest';
import { encodeWav, encodeWavBlob, wavByteSize } from './wav';

function ascii(buffer: ArrayBuffer, start: number, length: number): string {
  return String.fromCharCode(...new Uint8Array(buffer, start, length));
}

describe('encodeWav', () => {
  it('writes a correct RIFF/WAVE header for stereo 44.1 kHz', () => {
    const frames = 4410;
    const left = new Float32Array(frames).fill(0.5);
    const right = new Float32Array(frames).fill(-0.5);
    const buffer = encodeWav([left, right], 44100);
    const view = new DataView(buffer);

    expect(ascii(buffer, 0, 4)).toBe('RIFF');
    expect(ascii(buffer, 8, 4)).toBe('WAVE');
    expect(ascii(buffer, 12, 4)).toBe('fmt ');
    expect(ascii(buffer, 36, 4)).toBe('data');
    expect(view.getUint32(4, true)).toBe(buffer.byteLength - 8);
    expect(view.getUint16(20, true)).toBe(1); // PCM
    expect(view.getUint16(22, true)).toBe(2); // channels
    expect(view.getUint32(24, true)).toBe(44100);
    expect(view.getUint32(28, true)).toBe(44100 * 2 * 2); // byte rate
    expect(view.getUint16(32, true)).toBe(4); // block align
    expect(view.getUint16(34, true)).toBe(16); // bit depth
    expect(view.getUint32(40, true)).toBe(frames * 2 * 2);
    expect(buffer.byteLength).toBe(wavByteSize(frames, 2));
  });

  it('interleaves samples and clamps out-of-range values', () => {
    const buffer = encodeWav([new Float32Array([1, 2]), new Float32Array([-1, -2])], 16000);
    const view = new DataView(buffer);
    expect(view.getInt16(44, true)).toBe(32767);
    expect(view.getInt16(46, true)).toBe(-32768);
    expect(view.getInt16(48, true)).toBe(32767);
    expect(view.getInt16(50, true)).toBe(-32768);
  });

  it('encodes mono and produces an audio/wav Blob', () => {
    const blob = encodeWavBlob([new Float32Array(1600)], 16000);
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBe(wavByteSize(1600, 1));
  });

  it('rejects invalid input', () => {
    expect(() => encodeWav([], 44100)).toThrow();
    expect(() => encodeWav([new Float32Array(4)], 0)).toThrow();
    expect(() => encodeWav([new Float32Array(4), new Float32Array(3)], 44100)).toThrow();
  });
});
