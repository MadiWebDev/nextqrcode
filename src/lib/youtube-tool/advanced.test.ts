import { describe, expect, it } from 'vitest';
import {
  appendHistory,
  checkChapters,
  clampTrim,
  cropRect,
  embedSnippet,
  fadeGainAt,
  formatTimestamp,
  measureLoudness,
  normalizeGain,
  outputDuration,
  parseHistory,
  parseTimestamp,
  rotatedDimensions,
  thumbnailSizes,
  timestampUrl,
  waveformPeaks,
} from './advanced';
import { encodeGif, lzwEncode, quantizeFrame } from './gif';

const ID = 'dQw4w9WgXcQ';

describe('timestamps', () => {
  it('parses plain seconds and clock forms', () => {
    expect(parseTimestamp('90')).toBe(90);
    expect(parseTimestamp('1:30')).toBe(90);
    expect(parseTimestamp('1:02:03')).toBe(3723);
    expect(parseTimestamp('0:00')).toBe(0);
  });
  it('rejects invalid input', () => {
    expect(parseTimestamp('')).toBeNull();
    expect(parseTimestamp('1:99')).toBeNull();
    expect(parseTimestamp('abc')).toBeNull();
    expect(parseTimestamp('-5')).toBeNull();
  });
  it('formats and builds links', () => {
    expect(formatTimestamp(90)).toBe('1:30');
    expect(formatTimestamp(3723)).toBe('1:02:03');
    expect(timestampUrl(ID, 90)).toBe(`https://www.youtube.com/watch?v=${ID}&t=90s`);
    expect(timestampUrl(ID, 0)).toBe(`https://www.youtube.com/watch?v=${ID}`);
    expect(timestampUrl('bad', 5)).toBeNull();
    expect(embedSnippet(ID, 30)).toContain('youtube-nocookie.com/embed/' + ID + '?start=30');
  });
});

describe('thumbnails', () => {
  it('lists sizes for a valid id only', () => {
    const sizes = thumbnailSizes(ID);
    expect(sizes).toHaveLength(5);
    expect(sizes[0].url).toBe(`https://i.ytimg.com/vi/${ID}/maxresdefault.jpg`);
    expect(thumbnailSizes('nope')).toEqual([]);
  });
});

describe('chapters', () => {
  it('accepts a valid list and formats it', () => {
    const check = checkChapters('0:00 Intro\n0:45 Setup\n2:10 Demo');
    expect(check.errors).toEqual([]);
    expect(check.formatted).toBe('0:00 Intro\n0:45 Setup\n2:10 Demo');
  });
  it('flags missing 0:00, too few, and short chapters', () => {
    expect(checkChapters('0:10 Intro\n1:00 A\n2:00 B').errors.join()).toContain('0:00');
    expect(checkChapters('0:00 Intro\n1:00 A').errors.join()).toContain('three');
    expect(checkChapters('0:00 Intro\n0:05 A\n1:00 B').errors.join()).toContain('10 seconds');
  });
  it('sorts and reports unreadable lines', () => {
    const check = checkChapters('2:00 Demo\nhello\n0:00 Intro\n1:00 Setup');
    expect(check.chapters.map((c) => c.title)).toEqual(['Intro', 'Setup', 'Demo']);
    expect(check.errors.join()).toContain('Could not read');
  });
});

describe('trim, speed, crop, rotate', () => {
  it('clamps trim ranges', () => {
    expect(clampTrim(10, 40, 100)).toEqual({ start: 10, end: 40, duration: 30 });
    expect(clampTrim(-5, 999, 100)).toEqual({ start: 0, end: 100, duration: 100 });
    expect(clampTrim(50, 50, 100)).toBeNull();
    expect(clampTrim(0, null, 60)?.duration).toBe(60);
  });
  it('computes output duration at speed', () => {
    expect(outputDuration(60, 2)).toBe(30);
    expect(outputDuration(60, 0.5)).toBe(120);
  });
  it('centre-crops to aspect presets with even dimensions', () => {
    expect(cropRect(1920, 1080, '9:16')).toEqual({ x: 657, y: 0, width: 606, height: 1080 });
    expect(cropRect(1920, 1080, '1:1')).toEqual({ x: 420, y: 0, width: 1080, height: 1080 });
    expect(cropRect(1080, 1920, '16:9').width).toBe(1080);
    expect(cropRect(1920, 1080, 'original')).toEqual({ x: 0, y: 0, width: 1920, height: 1080 });
  });
  it('rotates dimensions', () => {
    expect(rotatedDimensions(1920, 1080, 90)).toEqual({ width: 1080, height: 1920 });
    expect(rotatedDimensions(1920, 1080, 180)).toEqual({ width: 1920, height: 1080 });
  });
});

describe('waveform and loudness', () => {
  it('computes peaks per bucket', () => {
    const data = new Float32Array([0.1, -0.9, 0.2, 0.3, -0.4, 0.05]);
    expect(waveformPeaks(data, 3)[0]).toBeCloseTo(0.9, 5);
    expect(waveformPeaks(data, 3)[2]).toBeCloseTo(0.4, 5);
    expect(waveformPeaks(new Float32Array(0), 3)).toEqual([]);
  });
  it('measures peak/RMS and normalise gain', () => {
    const loudness = measureLoudness([new Float32Array([0.5, -0.5, 0.5, -0.5])]);
    expect(loudness.peak).toBe(0.5);
    expect(loudness.peakDb).toBeCloseTo(-6.02, 1);
    expect(normalizeGain(0.5)).toBeCloseTo(1.782, 2);
    expect(normalizeGain(0)).toBe(1);
    expect(normalizeGain(0.0001)).toBeLessThanOrEqual(Math.pow(10, 24 / 20));
  });
  it('fades at the edges', () => {
    expect(fadeGainAt(0, 60, 2, 2)).toBe(0);
    expect(fadeGainAt(1, 60, 2, 2)).toBe(0.5);
    expect(fadeGainAt(30, 60, 2, 2)).toBe(1);
    expect(fadeGainAt(59, 60, 2, 2)).toBe(0.5);
  });
});

describe('history', () => {
  it('parses defensively and caps length', () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory('not json')).toEqual([]);
    expect(parseHistory('[{"name":"a","operation":"wav","size":1,"at":2},{"bad":1}]')).toHaveLength(
      1
    );
    let history = parseHistory(null);
    for (let i = 0; i < 25; i++) {
      history = appendHistory(history, { name: `f${i}`, operation: 'wav', size: i, at: i });
    }
    expect(history).toHaveLength(20);
    expect(history[0].name).toBe('f24');
  });
});

describe('gif encoder', () => {
  it('quantises to 3-3-2 palette indexes', () => {
    const frame = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255]);
    expect([...quantizeFrame(frame)]).toEqual([0xe0, 0x1c]);
  });
  it('produces a valid GIF89a stream', () => {
    const pixels = new Uint8ClampedArray(4 * 4 * 4).fill(128);
    const gif = encodeGif(4, 4, [
      { data: pixels, delayCs: 10 },
      { data: pixels, delayCs: 10 },
    ]);
    expect(String.fromCharCode(...gif.slice(0, 6))).toBe('GIF89a');
    expect(gif[gif.length - 1]).toBe(0x3b);
    // Two image descriptors (0x2c) after the palette.
    const descriptors = [...gif.slice(13 + 768)].filter((b) => b === 0x2c).length;
    expect(descriptors).toBeGreaterThanOrEqual(2);
  });
  it('lzw output is sub-blocked and terminated', () => {
    const encoded = lzwEncode(new Uint8Array(1000).fill(7));
    expect(encoded[encoded.length - 1]).toBe(0);
    expect(encoded[0]).toBeLessThanOrEqual(255);
  });
  it('rejects empty input', () => {
    expect(() => encodeGif(0, 4, [])).toThrow();
  });
});
