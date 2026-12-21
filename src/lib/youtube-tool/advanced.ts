/**
 * Pure helpers for the advanced studio features: timestamp links,
 * thumbnail sizes, description chapters, trim ranges, aspect crops,
 * rotation geometry, waveform peaks, loudness maths and job history.
 * No DOM access — everything here is unit-testable.
 */

import { isValidVideoId } from './url';

// ── Timestamps & share links ─────────────────────────────────────────

/** Parse "90", "1:30" or "1:02:03" into seconds. Null when invalid. */
export function parseTimestamp(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^\d+$/.test(trimmed)) return Number(trimmed);
  const match = trimmed.match(/^(?:(\d+):)?([0-5]?\d):([0-5]\d)$/);
  if (!match) return null;
  const [, h, m, s] = match;
  return Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s);
}

/** Format seconds as YouTube-style "0:00" / "1:02:03". */
export function formatTimestamp(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function timestampUrl(videoId: string, seconds: number): string | null {
  if (!isValidVideoId(videoId)) return null;
  const t = Math.max(0, Math.floor(seconds));
  return `https://www.youtube.com/watch?v=${videoId}${t > 0 ? `&t=${t}s` : ''}`;
}

export function embedSnippet(videoId: string, seconds = 0): string | null {
  if (!isValidVideoId(videoId)) return null;
  const start = Math.max(0, Math.floor(seconds));
  const src = `https://www.youtube-nocookie.com/embed/${videoId}${start > 0 ? `?start=${start}` : ''}`;
  return `<iframe width="560" height="315" src="${src}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
}

// ── Thumbnails ───────────────────────────────────────────────────────

export interface ThumbnailSize {
  key: string;
  label: string;
  width: number;
  height: number;
  url: string;
}

const THUMBNAIL_VARIANTS: Array<Omit<ThumbnailSize, 'url'>> = [
  { key: 'maxresdefault', label: 'Maximum (1280×720, when available)', width: 1280, height: 720 },
  { key: 'sddefault', label: 'Standard (640×480)', width: 640, height: 480 },
  { key: 'hqdefault', label: 'High (480×360)', width: 480, height: 360 },
  { key: 'mqdefault', label: 'Medium (320×180)', width: 320, height: 180 },
  { key: 'default', label: 'Small (120×90)', width: 120, height: 90 },
];

/**
 * Public thumbnail image URLs for a video ID. Note maxresdefault only
 * exists for videos uploaded in HD; YouTube serves a small placeholder
 * otherwise, which the UI warns about.
 */
export function thumbnailSizes(videoId: string): ThumbnailSize[] {
  if (!isValidVideoId(videoId)) return [];
  return THUMBNAIL_VARIANTS.map((variant) => ({
    ...variant,
    url: `https://i.ytimg.com/vi/${videoId}/${variant.key}.jpg`,
  }));
}

// ── Description chapters ─────────────────────────────────────────────

export interface Chapter {
  seconds: number;
  title: string;
}

export interface ChapterCheck {
  chapters: Chapter[];
  errors: string[];
  /** Normalised "0:00 Title" lines, sorted, ready to paste. */
  formatted: string;
}

/**
 * Validate a chapter list against YouTube's rules: first chapter at
 * 0:00, at least three chapters, each at least 10 seconds long.
 */
export function checkChapters(input: string): ChapterCheck {
  const chapters: Chapter[] = [];
  const errors: string[] = [];
  for (const rawLine of input.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^(\d+(?::[0-5]?\d){0,2})\s*[-–—:]?\s+(.+)$/);
    if (!match) {
      errors.push(`Could not read line: “${line}” — use “0:00 Title” format.`);
      continue;
    }
    const seconds = parseTimestamp(match[1]);
    if (seconds === null) {
      errors.push(`Invalid timestamp in line: “${line}”.`);
      continue;
    }
    chapters.push({ seconds, title: match[2].trim() });
  }
  chapters.sort((a, b) => a.seconds - b.seconds);
  if (chapters.length > 0 && chapters[0].seconds !== 0) {
    errors.push('The first chapter must start at 0:00 or YouTube ignores the list.');
  }
  if (chapters.length > 0 && chapters.length < 3) {
    errors.push('YouTube needs at least three chapters.');
  }
  for (let i = 1; i < chapters.length; i++) {
    if (chapters[i].seconds - chapters[i - 1].seconds < 10) {
      errors.push(`“${chapters[i].title}” starts less than 10 seconds after the previous chapter.`);
    }
  }
  const formatted = chapters
    .map((chapter) => `${formatTimestamp(chapter.seconds)} ${chapter.title}`)
    .join('\n');
  return { chapters, errors, formatted };
}

// ── Trim, speed, crop, rotate ────────────────────────────────────────

export interface TrimRange {
  start: number;
  end: number;
  duration: number;
}

/** Clamp a requested trim to the media duration; null when empty. */
export function clampTrim(
  start: number,
  end: number | null,
  mediaDuration: number
): TrimRange | null {
  if (!Number.isFinite(mediaDuration) || mediaDuration <= 0) return null;
  const safeStart = Math.min(Math.max(0, Number.isFinite(start) ? start : 0), mediaDuration);
  const safeEnd =
    end === null || !Number.isFinite(end) || end <= 0
      ? mediaDuration
      : Math.min(Math.max(end, safeStart), mediaDuration);
  if (safeEnd - safeStart < 0.1) return null;
  return { start: safeStart, end: safeEnd, duration: safeEnd - safeStart };
}

export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;

export function outputDuration(inputSeconds: number, speed: number): number {
  if (!Number.isFinite(inputSeconds) || inputSeconds <= 0) return 0;
  if (!Number.isFinite(speed) || speed <= 0) return inputSeconds;
  return inputSeconds / speed;
}

export type AspectPreset = 'original' | '16:9' | '9:16' | '1:1' | '4:5';

export const ASPECT_PRESETS: Array<{ value: AspectPreset; label: string }> = [
  { value: 'original', label: 'Original aspect' },
  { value: '16:9', label: '16:9 landscape (YouTube)' },
  { value: '9:16', label: '9:16 vertical (Shorts/Reels)' },
  { value: '1:1', label: '1:1 square' },
  { value: '4:5', label: '4:5 portrait (feed)' },
];

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Centre-crop rectangle for an aspect preset, even dimensions. */
export function cropRect(
  sourceWidth: number,
  sourceHeight: number,
  preset: AspectPreset
): CropRect {
  const even = (n: number) => Math.max(2, Math.floor(n / 2) * 2);
  if (preset === 'original' || sourceWidth <= 0 || sourceHeight <= 0) {
    return { x: 0, y: 0, width: even(sourceWidth), height: even(sourceHeight) };
  }
  const [aw, ah] = preset.split(':').map(Number);
  const target = aw / ah;
  const source = sourceWidth / sourceHeight;
  let width = sourceWidth;
  let height = sourceHeight;
  if (source > target) width = sourceHeight * target;
  else height = sourceWidth / target;
  width = even(width);
  height = even(height);
  return {
    x: Math.floor((sourceWidth - width) / 2),
    y: Math.floor((sourceHeight - height) / 2),
    width,
    height,
  };
}

export type Rotation = 0 | 90 | 180 | 270;

export function rotatedDimensions(
  width: number,
  height: number,
  rotation: Rotation
): { width: number; height: number } {
  return rotation === 90 || rotation === 270 ? { width: height, height: width } : { width, height };
}

// ── Waveform & loudness ──────────────────────────────────────────────

/** Peak amplitude per bucket, for drawing a waveform. */
export function waveformPeaks(channelData: Float32Array, buckets: number): number[] {
  if (buckets <= 0 || channelData.length === 0) return [];
  const peaks: number[] = [];
  const perBucket = channelData.length / buckets;
  for (let bucket = 0; bucket < buckets; bucket++) {
    const from = Math.floor(bucket * perBucket);
    const to = Math.min(channelData.length, Math.floor((bucket + 1) * perBucket));
    let peak = 0;
    for (let i = from; i < to; i++) {
      const value = Math.abs(channelData[i]);
      if (value > peak) peak = value;
    }
    peaks.push(peak);
  }
  return peaks;
}

export interface Loudness {
  peak: number;
  peakDb: number;
  rmsDb: number;
}

export function measureLoudness(channels: Float32Array[]): Loudness {
  let peak = 0;
  let sumSquares = 0;
  let count = 0;
  for (const channel of channels) {
    for (let i = 0; i < channel.length; i++) {
      const value = Math.abs(channel[i]);
      if (value > peak) peak = value;
      sumSquares += channel[i] * channel[i];
      count++;
    }
  }
  const rms = count > 0 ? Math.sqrt(sumSquares / count) : 0;
  const toDb = (value: number) => (value > 0 ? 20 * Math.log10(value) : -Infinity);
  return { peak, peakDb: toDb(peak), rmsDb: toDb(rms) };
}

/**
 * Gain that peak-normalises to the target ceiling (default −1 dBFS,
 * a safe mastering ceiling). Never boosts silence or near-silence by
 * more than +24 dB, so hiss is not amplified into a roar.
 */
export function normalizeGain(peak: number, targetDb = -1): number {
  if (!Number.isFinite(peak) || peak <= 0) return 1;
  const target = Math.pow(10, targetDb / 20);
  return Math.min(target / peak, Math.pow(10, 24 / 20));
}

/** Linear fade multiplier at a position, for preview maths/tests. */
export function fadeGainAt(
  positionSeconds: number,
  durationSeconds: number,
  fadeInSeconds: number,
  fadeOutSeconds: number
): number {
  let gain = 1;
  if (fadeInSeconds > 0 && positionSeconds < fadeInSeconds) {
    gain = Math.min(gain, Math.max(0, positionSeconds / fadeInSeconds));
  }
  const remaining = durationSeconds - positionSeconds;
  if (fadeOutSeconds > 0 && remaining < fadeOutSeconds) {
    gain = Math.min(gain, Math.max(0, remaining / fadeOutSeconds));
  }
  return gain;
}

// ── Job history (localStorage) ───────────────────────────────────────

export interface JobRecord {
  name: string;
  operation: string;
  size: number;
  at: number;
}

export const HISTORY_KEY = 'youtube-tool:history';
export const HISTORY_LIMIT = 20;

export function parseHistory(raw: string | null): JobRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is JobRecord =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof (entry as JobRecord).name === 'string' &&
          typeof (entry as JobRecord).operation === 'string' &&
          typeof (entry as JobRecord).size === 'number' &&
          typeof (entry as JobRecord).at === 'number'
      )
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function appendHistory(history: JobRecord[], record: JobRecord): JobRecord[] {
  return [record, ...history].slice(0, HISTORY_LIMIT);
}
