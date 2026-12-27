export type RasterFormat =
  'jpeg' | 'png' | 'webp' | 'avif' | 'gif' | 'bmp' | 'tiff' | 'heic' | 'svg' | 'ico' | 'unknown';

export type OutputFormat = 'jpeg' | 'png' | 'webp' | 'avif' | 'gif';

export const MIME_BY_FORMAT: Record<Exclude<RasterFormat, 'unknown'>, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  bmp: 'image/bmp',
  tiff: 'image/tiff',
  heic: 'image/heic',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
};

export const EXT_BY_FORMAT: Record<Exclude<RasterFormat, 'unknown'>, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  avif: 'avif',
  gif: 'gif',
  bmp: 'bmp',
  tiff: 'tiff',
  heic: 'heic',
  svg: 'svg',
  ico: 'ico',
};

export const FORMAT_BY_MIME: Record<string, RasterFormat> = {
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/tiff': 'tiff',
  'image/heic': 'heic',
  'image/heif': 'heic',
  'image/svg+xml': 'svg',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
};

export class ImageToolError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'ImageToolError';
    this.code = code;
  }
}

export const MAX_INPUT_BYTES = 60 * 1024 * 1024;
export const MAX_PIXELS = 100_000_000;
export const LARGE_IMAGE_PIXELS = 40_000_000;
export const MAX_OUTPUT_PIXELS = 100_000_000;

export interface FileInspection {
  format: RasterFormat;
  signatureMismatch: boolean;
  declaredMime: string;
  sizeBytes: number;
}
