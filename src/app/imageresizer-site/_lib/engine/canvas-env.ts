export interface PixelData {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

export interface Drawable {
  width: number;
  height: number;
}

export interface Ctx2D {
  readonly canvas: CanvasSurface;
  fillStyle: string;
  globalAlpha: number;
  globalCompositeOperation: string;
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality: 'low' | 'medium' | 'high';
  font: string;
  textAlign: string;
  textBaseline: string;
  drawImage(image: Drawable, dx: number, dy: number): void;
  drawImage(image: Drawable, dx: number, dy: number, dw: number, dh: number): void;
  drawImage(
    image: Drawable,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  clearRect(x: number, y: number, w: number, h: number): void;
  getImageData(x: number, y: number, w: number, h: number): PixelData;
  putImageData(data: PixelData, dx: number, dy: number): void;
  save(): void;
  restore(): void;
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  beginPath(): void;
  roundRect?: (x: number, y: number, w: number, h: number, r: number) => void;
  fill(): void;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
}

export interface CanvasSurface extends Drawable {
  getContext(type: '2d'): Ctx2D;
}

export interface CanvasEnv {
  createCanvas(width: number, height: number): CanvasSurface;
  canvasFromPixels(data: Uint8ClampedArray, width: number, height: number): CanvasSurface;
  decodeRaster(blob: Blob): Promise<Drawable>;
  encode(canvas: CanvasSurface, mime: string, quality?: number): Promise<Blob>;
  probeEncode(mime: string): Promise<boolean>;
  rasterizeSvg(svgText: string, width: number, height: number): Promise<Drawable>;
}

const encodeProbeCache = new Map<string, Promise<boolean>>();

function domCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`Canvas could not encode ${mime}`));
      },
      mime,
      quality
    );
  });
}

export const browserEnv: CanvasEnv = {
  createCanvas(width, height) {
    return domCanvas(width, height) as unknown as CanvasSurface;
  },

  canvasFromPixels(data, width, height) {
    const canvas = domCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable');
    const imageData = new ImageData(new Uint8ClampedArray(data), width, height);
    ctx.putImageData(imageData, 0, 0);
    return canvas as unknown as CanvasSurface;
  },

  async decodeRaster(blob) {
    if (typeof createImageBitmap === 'function') {
      try {
        return (await createImageBitmap(blob, {
          imageOrientation: 'from-image',
        } as ImageBitmapOptions)) as unknown as Drawable;
      } catch {}
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = 'sync';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image decode failed'));
        img.src = url;
      });
      return img as unknown as Drawable;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  },

  encode(canvas, mime, quality) {
    return canvasToBlob(canvas as unknown as HTMLCanvasElement, mime, quality);
  },

  probeEncode(mime) {
    let probe = encodeProbeCache.get(mime);
    if (!probe) {
      probe = (async () => {
        try {
          const blob = await canvasToBlob(domCanvas(2, 2), mime, 0.9);
          return blob.type === mime;
        } catch {
          return false;
        }
      })();
      encodeProbeCache.set(mime, probe);
    }
    return probe;
  },

  async rasterizeSvg(svgText, width, height) {
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('SVG could not be rasterized'));
        img.src = url;
      });
      const canvas = domCanvas(width, height);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('2D canvas context unavailable');
      ctx.drawImage(img, 0, 0, width, height);
      return canvas as unknown as CanvasSurface;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  },
};

export function releaseDrawable(drawable: Drawable): void {
  const maybe = drawable as unknown as { close?: () => void };
  if (typeof maybe.close === 'function') {
    try {
      maybe.close();
    } catch {}
  }
}
