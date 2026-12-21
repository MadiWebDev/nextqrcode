import { describe, expect, it } from 'vitest';
import {
  defaultBitrateKbps,
  estimateSize,
  formatBytes,
  formatDuration,
  qualityLadder,
  scaledDimensions,
  sniffMediaType,
  supportedRecorderFormats,
} from './media';

describe('formatBytes / formatDuration / estimateSize', () => {
  it('formats sizes', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(200 * 1024 * 1024)).toBe('200 MB');
    expect(formatBytes(-1)).toBe('—');
  });

  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(Number.NaN)).toBe('—');
  });

  it('estimates constant-bitrate size', () => {
    expect(estimateSize(1000, 60)).toBe(7_500_000);
    expect(estimateSize(0, 60)).toBe(0);
    expect(estimateSize(1000, 0)).toBe(0);
  });
});

describe('qualityLadder / scaledDimensions', () => {
  it('never offers an upscale', () => {
    expect(qualityLadder(1080).map((q) => q.height)).toEqual([null, 720, 480, 360]);
    expect(qualityLadder(720).map((q) => q.height)).toEqual([null, 480, 360]);
    expect(qualityLadder(240).map((q) => q.height)).toEqual([null]);
    expect(qualityLadder(2160).map((q) => q.height)).toEqual([null, 1080, 720, 480, 360]);
  });

  it('scales with even dimensions', () => {
    expect(scaledDimensions(1920, 1080, 720)).toEqual({ width: 1280, height: 720 });
    expect(scaledDimensions(1080, 1920, 720)).toEqual({ width: 406, height: 720 });
    expect(scaledDimensions(1280, 720, null)).toEqual({ width: 1280, height: 720 });
    expect(scaledDimensions(1280, 720, 1080)).toEqual({ width: 1280, height: 720 });
  });

  it('picks sensible default bitrates', () => {
    expect(defaultBitrateKbps(1080)).toBe(8000);
    expect(defaultBitrateKbps(360)).toBe(1200);
  });
});

describe('sniffMediaType', () => {
  const bytes = (...values: number[]) => new Uint8Array(values);
  const text = (s: string) => new TextEncoder().encode(s);

  it('recognises containers by magic bytes', () => {
    const wav = new Uint8Array(16);
    wav.set(text('RIFF'), 0);
    wav.set(text('WAVE'), 8);
    expect(sniffMediaType(wav)).toEqual({ kind: 'wav', media: 'audio' });

    expect(sniffMediaType(text('fLaCxxxx'))).toEqual({ kind: 'flac', media: 'audio' });
    expect(sniffMediaType(text('OggSxxxx'))).toEqual({ kind: 'ogg', media: 'audio' });
    expect(sniffMediaType(text('ID3xxxx'))).toEqual({ kind: 'mp3', media: 'audio' });
    expect(sniffMediaType(bytes(0xff, 0xfb, 0x90, 0x00))).toEqual({
      kind: 'mp3',
      media: 'audio',
    });
    expect(sniffMediaType(bytes(0x1a, 0x45, 0xdf, 0xa3, 0, 0))).toEqual({
      kind: 'webm',
      media: 'video',
    });

    const mp4 = new Uint8Array(16);
    mp4.set(text('ftyp'), 4);
    mp4.set(text('isom'), 8);
    expect(sniffMediaType(mp4)).toEqual({ kind: 'mp4', media: 'video' });

    const mov = new Uint8Array(16);
    mov.set(text('ftyp'), 4);
    mov.set(text('qt  '), 8);
    expect(sniffMediaType(mov)).toEqual({ kind: 'mov', media: 'video' });

    const m4a = new Uint8Array(16);
    m4a.set(text('ftyp'), 4);
    m4a.set(text('M4A '), 8);
    expect(sniffMediaType(m4a)).toEqual({ kind: 'm4a', media: 'audio' });
  });

  it('rejects non-media bytes', () => {
    expect(sniffMediaType(text('%PDF-1.7'))).toBeNull();
    expect(sniffMediaType(new Uint8Array(0))).toBeNull();
    expect(sniffMediaType(text('hello world!'))).toBeNull();
  });
});

describe('supportedRecorderFormats', () => {
  it('returns an empty list when MediaRecorder is unavailable', () => {
    // jsdom has no MediaRecorder — the probe must not throw.
    expect(supportedRecorderFormats()).toEqual([]);
  });
});
