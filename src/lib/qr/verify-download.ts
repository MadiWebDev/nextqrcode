/**
 * Scan-verified download check (Phase 4 homepage).
 *
 * Before a generated QR file is handed to the user, the exact pixels that
 * will be downloaded are decoded again in the browser and the decoded
 * payload is compared byte-for-byte with the payload the user entered.
 * Decoding uses jsQR, loaded lazily (`import('jsqr')`) so the decoder stays
 * out of the homepage's initial bundle and only loads on first use.
 *
 * Honest outcomes:
 * - `pass`         decoded payload === expected payload
 * - `mismatch`     something decoded, but it is not the expected payload
 * - `undecodable`  the decoder found no QR code in the rendered pixels
 *
 * A `mismatch`/`undecodable` result must be surfaced to the user, never
 * silently treated as success. Callers may still let the user download
 * after an explicit override, labelled as unverified.
 */

export type VerifyStatus = 'pass' | 'mismatch' | 'undecodable';

export interface VerifyResult {
  status: VerifyStatus;
  /** Payload the decoder actually read, or null when nothing decoded. */
  decoded: string | null;
  /** Payload the user asked to encode. */
  expected: string;
}

/** Minimal decoder shape (jsQR-compatible), injectable for tests. */
export type QrDecoder = (
  data: Uint8ClampedArray,
  width: number,
  height: number
) => { data: string } | null;

/** Pure comparison of an expected payload against a decoded one. */
export function comparePayload(expected: string, decoded: string | null): VerifyResult {
  if (decoded === null) return { status: 'undecodable', decoded: null, expected };
  if (decoded === expected) return { status: 'pass', decoded, expected };
  return { status: 'mismatch', decoded, expected };
}

/**
 * Verify raw RGBA pixels against the expected payload.
 * Pass `decode` in tests; in the browser the jsQR decoder is lazy-loaded.
 */
export async function verifyPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  expected: string,
  decode?: QrDecoder
): Promise<VerifyResult> {
  const decoder: QrDecoder = decode ?? ((await import('jsqr')).default as unknown as QrDecoder);
  let decoded: string | null = null;
  try {
    decoded = decoder(data, width, height)?.data ?? null;
  } catch {
    decoded = null;
  }
  return comparePayload(expected, decoded);
}

/**
 * Verify a rendered canvas. The canvas is first composited onto white —
 * the same condition as printing on white paper or placing a transparent
 * PNG on a light background — so a transparent-background export is judged
 * the way a scanner would see it on paper, not by its raw alpha pixels.
 */
export async function verifyCanvas(
  canvas: HTMLCanvasElement,
  expected: string,
  decode?: QrDecoder
): Promise<VerifyResult> {
  const flat = document.createElement('canvas');
  flat.width = canvas.width;
  flat.height = canvas.height;
  const ctx = flat.getContext('2d');
  if (!ctx || flat.width === 0 || flat.height === 0) {
    return comparePayload(expected, null);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(canvas, 0, 0);
  const imageData = ctx.getImageData(0, 0, flat.width, flat.height);
  return verifyPixels(imageData.data, flat.width, flat.height, expected, decode);
}

/**
 * Verify an SVG string by rasterizing it at a fixed size first.
 * The downloaded SVG is vector, so this checks the encoded modules, not
 * any particular print size.
 */
export async function verifySvg(
  svg: string,
  expected: string,
  decode?: QrDecoder,
  rasterSize = 512
): Promise<VerifyResult> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG rasterize failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = rasterSize;
    canvas.height = rasterSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) return comparePayload(expected, null);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rasterSize, rasterSize);
    ctx.drawImage(img, 0, 0, rasterSize, rasterSize);
    const imageData = ctx.getImageData(0, 0, rasterSize, rasterSize);
    return verifyPixels(imageData.data, rasterSize, rasterSize, expected, decode);
  } catch {
    return comparePayload(expected, null);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Short user-facing label for a verify outcome. */
export function verifyLabel(result: VerifyResult): string {
  switch (result.status) {
    case 'pass':
      return 'Scan check passed — the file decodes to exactly what you entered.';
    case 'mismatch':
      return 'Scan check failed — the file decodes to different content than you entered.';
    case 'undecodable':
      return 'Scan check failed — the file could not be decoded. Try higher contrast, a smaller logo, or a solid background.';
  }
}
