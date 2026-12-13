'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';

type Unit = [id: string, label: string, toBase: number];
interface Category {
  name: string;
  base: string;
  units: Unit[];
}

/** Factors convert one unit into the category base unit (exact international definitions). */
const CATEGORIES: Record<string, Category> = {
  length: {
    name: 'Length',
    base: 'metre',
    units: [
      ['mm', 'Millimetre (mm)', 0.001],
      ['cm', 'Centimetre (cm)', 0.01],
      ['m', 'Metre (m)', 1],
      ['km', 'Kilometre (km)', 1000],
      ['in', 'Inch (in)', 0.0254],
      ['ft', 'Foot (ft)', 0.3048],
      ['yd', 'Yard (yd)', 0.9144],
      ['mi', 'Mile (mi)', 1609.344],
      ['nmi', 'Nautical mile (nmi)', 1852],
    ],
  },
  mass: {
    name: 'Weight / Mass',
    base: 'kilogram',
    units: [
      ['mg', 'Milligram (mg)', 0.000001],
      ['g', 'Gram (g)', 0.001],
      ['kg', 'Kilogram (kg)', 1],
      ['t', 'Tonne (t)', 1000],
      ['oz', 'Ounce (oz)', 0.028349523125],
      ['lb', 'Pound (lb)', 0.45359237],
      ['st', 'Stone (st)', 6.35029318],
      ['tola', 'Tola (11.6638 g)', 0.0116638038],
      ['seer', 'Seer (0.93310 kg)', 0.933105],
      ['maund', 'Maund (37.3242 kg)', 37.3242],
    ],
  },
  volume: {
    name: 'Volume',
    base: 'litre',
    units: [
      ['ml', 'Millilitre (ml)', 0.001],
      ['l', 'Litre (l)', 1],
      ['m3', 'Cubic metre (m³)', 1000],
      ['tsp', 'Teaspoon (US)', 0.00492892159375],
      ['tbsp', 'Tablespoon (US)', 0.01478676478125],
      ['floz', 'Fluid ounce (US)', 0.0295735295625],
      ['cup', 'Cup (US)', 0.2365882365],
      ['gal', 'Gallon (US)', 3.785411784],
      ['igal', 'Gallon (UK)', 4.54609],
    ],
  },
  area: {
    name: 'Area',
    base: 'square metre',
    units: [
      ['m2', 'Square metre (m²)', 1],
      ['km2', 'Square kilometre (km²)', 1_000_000],
      ['ft2', 'Square foot (ft²)', 0.09290304],
      ['yd2', 'Square yard (yd²)', 0.83612736],
      ['ac', 'Acre', 4046.8564224],
      ['ha', 'Hectare (ha)', 10000],
      ['marla', 'Marla (272.25 ft²)', 25.2928526],
      ['kanal', 'Kanal (20 marla)', 505.857052],
    ],
  },
  speed: {
    name: 'Speed',
    base: 'metre per second',
    units: [
      ['ms', 'Metres per second (m/s)', 1],
      ['kmh', 'Kilometres per hour (km/h)', 1 / 3.6],
      ['mph', 'Miles per hour (mph)', 0.44704],
      ['kn', 'Knot (kn)', 1852 / 3600],
      ['fts', 'Feet per second (ft/s)', 0.3048],
    ],
  },
  time: {
    name: 'Time',
    base: 'second',
    units: [
      ['s', 'Second', 1],
      ['min', 'Minute', 60],
      ['h', 'Hour', 3600],
      ['d', 'Day', 86400],
      ['wk', 'Week', 604800],
      ['yr', 'Year (365.2425 days)', 31556952],
    ],
  },
  data: {
    name: 'Data storage',
    base: 'byte',
    units: [
      ['B', 'Byte (B)', 1],
      ['KB', 'Kilobyte (KB, 1,000 B)', 1e3],
      ['MB', 'Megabyte (MB)', 1e6],
      ['GB', 'Gigabyte (GB)', 1e9],
      ['TB', 'Terabyte (TB)', 1e12],
      ['KiB', 'Kibibyte (KiB, 1,024 B)', 1024],
      ['MiB', 'Mebibyte (MiB)', 1024 ** 2],
      ['GiB', 'Gibibyte (GiB)', 1024 ** 3],
      ['TiB', 'Tebibyte (TiB)', 1024 ** 4],
    ],
  },
};

const TEMPS = [
  ['C', 'Celsius (°C)'],
  ['F', 'Fahrenheit (°F)'],
  ['K', 'Kelvin (K)'],
] as const;

function toCelsius(v: number, u: string) {
  return u === 'F' ? ((v - 32) * 5) / 9 : u === 'K' ? v - 273.15 : v;
}
function fromCelsius(c: number, u: string) {
  return u === 'F' ? (c * 9) / 5 + 32 : u === 'K' ? c + 273.15 : c;
}

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
  return Number(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 8 });
}

export function UnitTool() {
  const [cat, setCat] = useState('length');
  const [value, setValue] = useState('1');
  const [from, setFrom] = useState('m');
  const [to, setTo] = useState('ft');

  const isTemp = cat === 'temperature';
  const units: readonly (readonly [string, string])[] = isTemp
    ? TEMPS
    : CATEGORIES[cat].units.map(([i, l]) => [i, l] as const);
  const v = parseFloat(value);

  const convert = (x: number, a: string, b: string) => {
    if (isTemp) return fromCelsius(toCelsius(x, a), b);
    const list = CATEGORIES[cat].units;
    const fa = list.find((u) => u[0] === a)?.[2] ?? 1;
    const fb = list.find((u) => u[0] === b)?.[2] ?? 1;
    return (x * fa) / fb;
  };

  const result = Number.isFinite(v) ? convert(v, from, to) : NaN;
  const all = useMemo(
    () =>
      Number.isFinite(v) ? units.map(([id, label]) => [label, convert(v, from, id)] as const) : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [v, from, cat]
  );

  const switchCat = (c: string) => {
    setCat(c);
    if (c === 'temperature') {
      setFrom('C');
      setTo('F');
    } else {
      setFrom(CATEGORIES[c].units[0][0]);
      setTo(CATEGORIES[c].units[Math.min(2, CATEGORIES[c].units.length - 1)][0]);
    }
  };

  const tabs: [string, string][] = [
    ...Object.entries(CATEGORIES).map(([k, c]) => [k, c.name] as [string, string]),
  ];
  tabs.splice(4, 0, ['temperature', 'Temperature']);

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Measurement type">
        {tabs.map(([k, name]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={cat === k}
            onClick={() => switchCat(k)}
            className={`px-3 py-1.5 rounded-full text-sm border ${cat === k ? 'bg-primary text-primary-foreground border-primary' : 'text-muted-foreground'}`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end text-sm">
        <label className="space-y-1.5">
          <span className="font-medium">Value</span>
          <input
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^0-9.\-eE+]/g, ''))}
            className="w-full rounded-md border bg-background px-3 py-2 font-mono"
          />
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-md border bg-background px-2 py-2"
            aria-label="From unit"
          >
            {units.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-label="Swap units"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          className="rounded-md border px-3 py-2 hover:bg-muted"
        >
          ⇄
        </button>
        <label className="space-y-1.5">
          <span className="font-medium">Result</span>
          <div
            className="rounded-md border bg-primary/5 px-3 py-2 font-mono font-bold min-h-[2.5rem]"
            aria-live="polite"
          >
            {fmt(result)}
          </div>
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-md border bg-background px-2 py-2"
            aria-label="To unit"
          >
            {units.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {all.length ? (
        <div>
          <h3 className="font-semibold text-sm mb-2">
            {fmt(v)} {units.find((u) => u[0] === from)?.[1]} equals
          </h3>
          <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {all.map(([label, val]) => (
              <li key={label} className="flex justify-between gap-3 border-b border-border/40 py-1">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-mono">{fmt(val)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Factors use the exact international definitions (for example 1 inch = 25.4 mm). Marla,
        kanal, tola, seer and maund follow the commonly used Pakistani values, which can differ by
        region; check local records for legal purposes. Calculations stay in your browser.
      </p>
    </Card>
  );
}
