/**
 * Pure media helpers for the video & audio utility: formatting, size
 * estimation, the resolution ladder, magic-byte sniffing for uploads,
 * and a MediaRecorder capability probe. No DOM access except the
 * guarded capability probe, so everything here is unit-testable.
 */

export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MB

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}

export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '—';
  const seconds = Math.round(totalSeconds);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Estimated file size in bytes for a constant-bitrate encode. */
export function estimateSize(bitrateKbps: number, seconds: number): number {
  if (!Number.isFinite(bitrateKbps) || !Number.isFinite(seconds)) return 0;
  if (bitrateKbps <= 0 || seconds <= 0) return 0;
  return Math.round((bitrateKbps * 1000 * seconds) / 8);
}

export interface QualityOption {
  /** Target height in px, or null for the source height. */
  height: number | null;
  label: string;
}

const LADDER = [1080, 720, 480, 360];

/**
 * Resolution choices for a source of the given height. Never offers an
 * upscale: rungs above the source height are dropped, and "Original"
 * is always first.
 */
export function qualityLadder(sourceHeight: number): QualityOption[] {
  const options: QualityOption[] = [
    {
      height: null,
      label:
        Number.isFinite(sourceHeight) && sourceHeight > 0
          ? `Original (${Math.round(sourceHeight)}p)`
          : 'Original',
    },
  ];
  if (!Number.isFinite(sourceHeight) || sourceHeight <= 0) return options;
  for (const height of LADDER) {
    if (height < sourceHeight) options.push({ height, label: `${height}p` });
  }
  return options;
}

/** Even-dimension output size for a target height, preserving aspect. */
export function scaledDimensions(
  sourceWidth: number,
  sourceHeight: number,
  targetHeight: number | null
): { width: number; height: number } {
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  if (!targetHeight || targetHeight >= sourceHeight) {
    return { width: even(sourceWidth), height: even(sourceHeight) };
  }
  const scale = targetHeight / sourceHeight;
  return { width: even(sourceWidth * scale), height: even(targetHeight) };
}

/** Sensible default video bitrate (kbps) for an output height. */
export function defaultBitrateKbps(height: number): number {
  if (height >= 1080) return 8000;
  if (height >= 720) return 5000;
  if (height >= 480) return 2500;
  return 1200;
}

export type SniffedKind = 'mp4' | 'webm' | 'mov' | 'mp3' | 'wav' | 'ogg' | 'flac' | 'm4a';

export interface SniffResult {
  kind: SniffedKind;
  media: 'video' | 'audio';
}

/**
 * Identify a file from its magic bytes — never trust the extension or
 * the browser-reported MIME type alone. Returns null for anything that
 * is not a recognised audio/video container.
 */
export function sniffMediaType(header: Uint8Array): SniffResult | null {
  const ascii = (start: number, length: number) =>
    String.fromCharCode(...header.slice(start, start + length));

  if (header.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WAVE') {
    return { kind: 'wav', media: 'audio' };
  }
  if (header.length >= 4 && ascii(0, 4) === 'fLaC') return { kind: 'flac', media: 'audio' };
  if (header.length >= 4 && ascii(0, 4) === 'OggS') {
    // Ogg can carry Opus/Vorbis audio or Theora video; the browser's
    // own decoder decides at preview time, so classify by container
    // and let loadedmetadata confirm. Audio is the common case.
    return { kind: 'ogg', media: 'audio' };
  }
  if (header.length >= 3 && ascii(0, 3) === 'ID3') return { kind: 'mp3', media: 'audio' };
  if (
    header.length >= 2 &&
    header[0] === 0xff &&
    (header[1] & 0xe0) === 0xe0 &&
    (header[1] & 0x06) !== 0 // layer bits set — an MPEG audio frame sync
  ) {
    return { kind: 'mp3', media: 'audio' };
  }
  // EBML header: WebM (and Matroska, which browsers generally cannot
  // play — preview will surface that honestly).
  if (
    header.length >= 4 &&
    header[0] === 0x1a &&
    header[1] === 0x45 &&
    header[2] === 0xdf &&
    header[3] === 0xa3
  ) {
    return { kind: 'webm', media: 'video' };
  }
  // ISO-BMFF family: bytes 4-7 are 'ftyp', brand follows.
  if (header.length >= 12 && ascii(4, 4) === 'ftyp') {
    const brand = ascii(8, 4);
    if (brand.startsWith('qt')) return { kind: 'mov', media: 'video' };
    if (brand.startsWith('M4A') || brand.startsWith('M4B')) {
      return { kind: 'm4a', media: 'audio' };
    }
    return { kind: 'mp4', media: 'video' };
  }
  return null;
}

export interface RecorderFormat {
  mimeType: string;
  container: 'webm' | 'mp4';
  label: string;
  extension: string;
}

const RECORDER_CANDIDATES: RecorderFormat[] = [
  {
    mimeType: 'video/webm;codecs=vp9,opus',
    container: 'webm',
    label: 'WebM (VP9 + Opus)',
    extension: 'webm',
  },
  {
    mimeType: 'video/webm;codecs=vp8,opus',
    container: 'webm',
    label: 'WebM (VP8 + Opus)',
    extension: 'webm',
  },
  { mimeType: 'video/webm', container: 'webm', label: 'WebM', extension: 'webm' },
  {
    mimeType: 'video/mp4;codecs=avc1,mp4a.40.2',
    container: 'mp4',
    label: 'MP4 (H.264 + AAC)',
    extension: 'mp4',
  },
  { mimeType: 'video/mp4', container: 'mp4', label: 'MP4', extension: 'mp4' },
];

/**
 * Which video formats this browser can actually record. MP4 only
 * appears when MediaRecorder genuinely supports it (Safari, recent
 * Chrome) — the UI must never offer a format that is not in this list.
 */
export function supportedRecorderFormats(): RecorderFormat[] {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return [];
  }
  const supported: RecorderFormat[] = [];
  const seenContainers = new Set<string>();
  for (const candidate of RECORDER_CANDIDATES) {
    try {
      if (!MediaRecorder.isTypeSupported(candidate.mimeType)) continue;
    } catch {
      continue;
    }
    // One entry per container: the best codec string for it.
    if (seenContainers.has(candidate.container)) continue;
    seenContainers.add(candidate.container);
    supported.push(candidate);
  }
  return supported;
}
