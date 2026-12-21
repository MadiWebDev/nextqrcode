/**
 * Minimal animated-GIF (GIF89a) encoder with zero dependencies.
 *
 * Frames arrive as RGBA pixel data (from a canvas) and are quantised
 * to a fixed 3-3-2 RGB palette (256 colours), then LZW-compressed.
 * The fixed palette keeps encoding fast and deterministic; quality is
 * what you would expect from a GIF — fine for short clips and memes,
 * not a video replacement. The UI caps clip length and width so files
 * stay sensible.
 */

export interface GifFrame {
  /** RGBA pixels, width*height*4 bytes. */
  data: Uint8ClampedArray;
  /** Frame delay in hundredths of a second (GIF time unit). */
  delayCs: number;
}

/** 3-3-2 palette: 3 bits red, 3 bits green, 2 bits blue. */
function buildPalette(): Uint8Array {
  const palette = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const r = (i >> 5) & 0x07;
    const g = (i >> 2) & 0x07;
    const b = i & 0x03;
    palette[i * 3] = Math.round((r / 7) * 255);
    palette[i * 3 + 1] = Math.round((g / 7) * 255);
    palette[i * 3 + 2] = Math.round((b / 3) * 255);
  }
  return palette;
}

export function quantizeFrame(data: Uint8ClampedArray): Uint8Array {
  const pixels = data.length / 4;
  const indexed = new Uint8Array(pixels);
  for (let i = 0; i < pixels; i++) {
    const r = data[i * 4] >> 5;
    const g = data[i * 4 + 1] >> 5;
    const b = data[i * 4 + 2] >> 6;
    indexed[i] = (r << 5) | (g << 2) | b;
  }
  return indexed;
}

/** GIF LZW compression of indexed pixels, as sub-blocked bytes. */
export function lzwEncode(indexed: Uint8Array, minCodeSize = 8): Uint8Array {
  const out: number[] = [];
  let current = 0;
  let currentBits = 0;
  const emit = (code: number, size: number) => {
    current |= code << currentBits;
    currentBits += size;
    while (currentBits >= 8) {
      out.push(current & 0xff);
      current >>= 8;
      currentBits -= 8;
    }
  };

  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dictionary = new Map<string, number>();

  const reset = () => {
    dictionary = new Map();
    for (let i = 0; i < clearCode; i++) dictionary.set(String(i), i);
    nextCode = endCode + 1;
    codeSize = minCodeSize + 1;
  };

  reset();
  emit(clearCode, codeSize);
  let prefix = String(indexed[0]);
  for (let i = 1; i < indexed.length; i++) {
    const suffix = indexed[i];
    const combined = `${prefix},${suffix}`;
    if (dictionary.has(combined)) {
      prefix = combined;
      continue;
    }
    emit(dictionary.get(prefix) as number, codeSize);
    if (nextCode < 4096) {
      dictionary.set(combined, nextCode);
      nextCode++;
      if (nextCode > 1 << codeSize && codeSize < 12) codeSize++;
    } else {
      emit(clearCode, codeSize);
      reset();
    }
    prefix = String(suffix);
  }
  emit(dictionary.get(prefix) as number, codeSize);
  emit(endCode, codeSize);
  if (currentBits > 0) out.push(current & 0xff);

  // Split into ≤255-byte sub-blocks, terminated by a zero block.
  const blocked: number[] = [];
  for (let i = 0; i < out.length; i += 255) {
    const chunk = out.slice(i, i + 255);
    blocked.push(chunk.length, ...chunk);
  }
  blocked.push(0);
  return new Uint8Array(blocked);
}

/** Encode frames into a complete animated GIF file. */
export function encodeGif(width: number, height: number, frames: GifFrame[]): Uint8Array {
  if (width <= 0 || height <= 0) throw new Error('GIF dimensions must be positive.');
  if (frames.length === 0) throw new Error('At least one frame is required.');
  const bytes: number[] = [];
  const push = (...values: number[]) => bytes.push(...values);
  const pushAscii = (text: string) => {
    for (let i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i));
  };
  const pushShort = (value: number) => push(value & 0xff, (value >> 8) & 0xff);

  pushAscii('GIF89a');
  pushShort(width);
  pushShort(height);
  push(0xf7, 0, 0); // 256-colour global palette, background 0
  for (const value of buildPalette()) bytes.push(value);

  // NETSCAPE2.0 looping extension (loop forever).
  push(0x21, 0xff, 11);
  pushAscii('NETSCAPE2.0');
  push(3, 1, 0, 0, 0);

  for (const frame of frames) {
    // Graphic Control Extension with frame delay.
    push(0x21, 0xf9, 4, 0);
    pushShort(Math.max(2, Math.round(frame.delayCs)));
    push(0, 0);
    // Image descriptor.
    push(0x2c);
    pushShort(0);
    pushShort(0);
    pushShort(width);
    pushShort(height);
    push(0);
    push(8); // LZW minimum code size
    for (const value of lzwEncode(quantizeFrame(frame.data))) bytes.push(value);
  }

  push(0x3b); // trailer
  return new Uint8Array(bytes);
}

export function encodeGifBlob(width: number, height: number, frames: GifFrame[]): Blob {
  const bytes = encodeGif(width, height, frames);
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}
