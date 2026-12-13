'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';

type RGB = [number, number, number];

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  let m = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4)
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  m = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+[\d.]+%?)?\s*\)$/.exec(s);
  if (m) return [clamp(+m[1], 0, 255), clamp(+m[2], 0, 255), clamp(+m[3], 0, 255)];
  m = /^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+[\d.]+%?)?\s*\)$/.exec(
    s
  );
  if (m) return hslToRgb(+m[1], clamp(+m[2], 0, 100), clamp(+m[3], 0, 100));
  return null;
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const R = r / 255,
    G = g / 255,
    B = b / 255;
  const max = Math.max(R, G, B),
    min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h = (h * 60 + 360) % 360;
  return [h, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const H = ((h % 360) + 360) % 360,
    S = s / 100,
    L = l / 100;
  const c = (1 - Math.abs(2 * L - 1)) * S;
  const x = c * (1 - Math.abs(((H / 60) % 2) - 1));
  const m = L - c / 2;
  const [r, g, b] =
    H < 60
      ? [c, x, 0]
      : H < 120
        ? [x, c, 0]
        : H < 180
          ? [0, c, x]
          : H < 240
            ? [0, x, c]
            : H < 300
              ? [x, 0, c]
              : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHsv([r, g, b]: RGB): [number, number, number] {
  const max = Math.max(r, g, b) / 255,
    min = Math.min(r, g, b) / 255;
  const [h] = rgbToHsl([r, g, b]);
  return [h, max === 0 ? 0 : ((max - min) / max) * 100, max * 100];
}

function rgbToCmyk([r, g, b]: RGB): [number, number, number, number] {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k === 1) return [0, 0, 0, 100];
  return [
    ((1 - r / 255 - k) / (1 - k)) * 100,
    ((1 - g / 255 - k) / (1 - k)) * 100,
    ((1 - b / 255 - k) / (1 - k)) * 100,
    k * 100,
  ];
}

const toHex = ([r, g, b]: RGB) =>
  '#' +
  [r, g, b]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

function luminance([r, g, b]: RGB) {
  const f = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a: RGB, b: RGB) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function ColorTool() {
  const [text, setText] = useState('#2563EB');
  const [copied, setCopied] = useState('');
  const rgb = parseColor(text);

  const data = useMemo(() => {
    if (!rgb) return null;
    const [h, s, l] = rgbToHsl(rgb);
    const [hv, sv, vv] = rgbToHsv(rgb);
    const [c, m, y, k] = rgbToCmyk(rgb);
    const r0 = Math.round;
    return {
      hex: toHex(rgb),
      rgb: `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`,
      hsl: `hsl(${r0(h)}, ${r0(s)}%, ${r0(l)}%)`,
      hsv: `hsv(${r0(hv)}, ${r0(sv)}%, ${r0(vv)}%)`,
      cmyk: `cmyk(${r0(c)}%, ${r0(m)}%, ${r0(y)}%, ${r0(k)}%)`,
      onWhite: contrast(rgb, [255, 255, 255]),
      onBlack: contrast(rgb, [0, 0, 0]),
      h,
      s,
      l,
    };
  }, [rgb]);

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(''), 1200);
    } catch {
      setCopied('');
    }
  };

  const palette = data
    ? (
        [
          ['Complementary', [data.h + 180]],
          ['Analogous', [data.h - 30, data.h + 30]],
          ['Triadic', [data.h + 120, data.h + 240]],
        ] as [string, number[]][]
      ).map(
        ([name, hues]) => [name, hues.map((hh) => toHex(hslToRgb(hh, data.s, data.l)))] as const
      )
    : [];

  const grade = (r: number) =>
    r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA Large only' : 'Fail';

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Pick a colour</span>
          <input
            type="color"
            value={rgb ? toHex(rgb).toLowerCase() : '#000000'}
            onChange={(e) => setText(e.target.value.toUpperCase())}
            className="block h-11 w-16 cursor-pointer rounded border p-1"
            aria-label="Colour picker"
          />
        </label>
        <label className="flex-1 min-w-[12rem] space-y-1.5 text-sm">
          <span className="font-medium">Or type HEX, rgb() or hsl()</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            className="w-full rounded-md border bg-background px-3 py-2.5 font-mono"
            placeholder="#2563EB, rgb(37, 99, 235) or hsl(221, 83%, 53%)"
          />
        </label>
      </div>

      {!data || !rgb ? (
        <p className="text-sm text-red-600">
          That is not a recognised colour. Try a HEX value like #2563EB, rgb(37, 99, 235) or
          hsl(221, 83%, 53%).
        </p>
      ) : (
        <>
          <div
            className="h-24 rounded-xl border"
            style={{ backgroundColor: data.hex }}
            role="img"
            aria-label={`Preview of ${data.hex}`}
          />
          <ul className="grid sm:grid-cols-2 gap-2 text-sm">
            {(
              [
                ['HEX', data.hex],
                ['RGB', data.rgb],
                ['HSL', data.hsl],
                ['HSV', data.hsv],
                ['CMYK (approx.)', data.cmyk],
              ] as const
            ).map(([label, value]) => (
              <li
                key={label}
                className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
              >
                <span>
                  <span className="text-xs text-muted-foreground block">{label}</span>
                  <span className="font-mono">{value}</span>
                </span>
                <button
                  type="button"
                  onClick={() => copy(label, value)}
                  className="text-xs text-primary hover:underline"
                >
                  {copied === label ? 'Copied' : 'Copy'}
                </button>
              </li>
            ))}
          </ul>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div
              className="rounded-lg p-4 border"
              style={{ backgroundColor: data.hex, color: '#fff' }}
            >
              White text on this colour: <strong>{data.onWhite.toFixed(2)}:1</strong> (
              {grade(data.onWhite)})
            </div>
            <div
              className="rounded-lg p-4 border"
              style={{ backgroundColor: data.hex, color: '#000' }}
            >
              Black text on this colour: <strong>{data.onBlack.toFixed(2)}:1</strong> (
              {grade(data.onBlack)})
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Harmonies from this colour</h3>
            {palette.map(([name, hexes]) => (
              <div key={name} className="flex items-center gap-3 text-sm">
                <span className="w-28 text-muted-foreground">{name}</span>
                <div className="flex gap-2">
                  <span
                    className="h-8 w-8 rounded border"
                    style={{ backgroundColor: data.hex }}
                    title={data.hex}
                  />
                  {hexes.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setText(h)}
                      className="h-8 w-8 rounded border"
                      style={{ backgroundColor: h }}
                      title={`${h} (click to load)`}
                      aria-label={`Load ${h}`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-muted-foreground">{hexes.join('  ')}</span>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="text-xs text-muted-foreground">
        CMYK here is a simple mathematical conversion for reference; real print results depend on
        the printer, ink, paper and colour profile. Everything runs in your browser.
      </p>
    </Card>
  );
}
