'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';

const fmt = (n: number) =>
  Number.isFinite(n)
    ? Number(n.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 })
    : '—';

function Field({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <input
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9.\-]/g, ''))}
        className="w-28 sm:w-32 rounded-md border bg-background px-3 py-2 font-mono"
      />
    </label>
  );
}

function Row({
  children,
  result,
  note,
}: {
  children: React.ReactNode;
  result: string;
  note?: string;
}) {
  return (
    <div className="rounded-xl border p-4 space-y-2">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2 text-sm">{children}</div>
      <p className="text-lg font-bold font-mono" aria-live="polite">
        = {result}
      </p>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}

export function PercentageTool() {
  const [a1, setA1] = useState('15');
  const [b1, setB1] = useState('200');
  const [a2, setA2] = useState('30');
  const [b2, setB2] = useState('120');
  const [a3, setA3] = useState('80');
  const [b3, setB3] = useState('100');
  const [a4, setA4] = useState('250');
  const [b4, setB4] = useState('20');
  const [a5, setA5] = useState('120');
  const [b5, setB5] = useState('20');

  const n = (s: string) => parseFloat(s);
  const r1 = (n(a1) / 100) * n(b1);
  const r2 = (n(a2) / n(b2)) * 100;
  const r3 = ((n(b3) - n(a3)) / Math.abs(n(a3))) * 100;
  const r4 = n(a4) * (1 + n(b4) / 100);
  const r5 = n(a5) / (1 + n(b5) / 100);

  const sign = (x: number) => (Number.isFinite(x) ? `${x > 0 ? '+' : ''}${fmt(x)}%` : '—');

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <Row result={fmt(r1)} note="Percentage of a number, such as a tip, tax or commission.">
        <span>What is</span>
        <Field id="p1a" label="percent" value={a1} onChange={setA1} />
        <span>% of</span>
        <Field id="p1b" label="number" value={b1} onChange={setB1} />
      </Row>
      <Row
        result={`${fmt(r2)}%`}
        note="Finds what share one number is of another, such as a test score or a discount rate."
      >
        <Field id="p2a" label="number" value={a2} onChange={setA2} />
        <span>is what percent of</span>
        <Field id="p2b" label="total" value={b2} onChange={setB2} />
      </Row>
      <Row
        result={sign(r3)}
        note="Percentage change from the first value to the second. Positive means an increase."
      >
        <span>Change from</span>
        <Field id="p3a" label="old value" value={a3} onChange={setA3} />
        <span>to</span>
        <Field id="p3b" label="new value" value={b3} onChange={setB3} />
      </Row>
      <Row
        result={fmt(r4)}
        note="Adds a percentage on top, such as sales tax or a markup. Use a negative percent for a discount."
      >
        <Field id="p4a" label="number" value={a4} onChange={setA4} />
        <span>increased by</span>
        <Field id="p4b" label="percent" value={b4} onChange={setB4} />
        <span>%</span>
      </Row>
      <Row
        result={fmt(r5)}
        note="Reverses a percentage increase to find the original, such as the price before tax."
      >
        <span>Original, if</span>
        <Field id="p5a" label="final amount" value={a5} onChange={setA5} />
        <span>is after +</span>
        <Field id="p5b" label="percent" value={b5} onChange={setB5} />
        <span>%</span>
      </Row>
      <p className="text-xs text-muted-foreground">
        All calculations run in your browser. Results are rounded to six decimal places.
      </p>
    </Card>
  );
}
