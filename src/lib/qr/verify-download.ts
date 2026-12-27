export type VerifyStatus = 'pass' | 'mismatch' | 'undecodable';

export interface VerifyResult {
  status: VerifyStatus;
  decoded: string | null;
  expected: string;
}

export type QrDecoder = (
  data: Uint8ClampedArray,
  width: number,
  height: number
) => { data: string } | null;

export function comparePayload(expected: string, decoded: string | null): VerifyResult {
  if (decoded === null) return { status: 'undecodable', decoded: null, expected };
  if (decoded === expected) return { status: 'pass', decoded, expected };
  return { status: 'mismatch', decoded, expected };
}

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
