export interface NamingContext {
  originalName: string;
  width?: number;
  height?: number;
  format?: string;
  index?: number;
  date?: Date;
}

export function baseNameOf(fileName: string): string {
  const noExt = fileName.replace(/\.[^.]+$/, '');
  return noExt || 'image';
}

export function sanitizeFileBase(raw: string): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^\.+/, '')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || 'image';
}

export function buildOutputName(pattern: string, ctx: NamingContext, extension: string): string {
  const date = ctx.date ?? new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const replaced = pattern
    .replaceAll('{name}', baseNameOf(ctx.originalName))
    .replaceAll('{w}', ctx.width !== undefined ? String(ctx.width) : '')
    .replaceAll('{h}', ctx.height !== undefined ? String(ctx.height) : '')
    .replaceAll('{format}', ctx.format ?? extension)
    .replaceAll('{date}', `${yyyy}-${mm}-${dd}`)
    .replaceAll('{index}', String((ctx.index ?? 0) + 1).padStart(3, '0'));
  const base = sanitizeFileBase(replaced.replace(/\.[^.]*$/, ''));
  return `${base}.${extension.replace(/^\./, '')}`;
}

export const DEFAULT_NAME_PATTERN = '{name}-{w}x{h}';
