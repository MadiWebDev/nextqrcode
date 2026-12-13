'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';

const CURRENCIES = ['PKR', 'USD', 'GBP', 'EUR', 'AED', 'INR', 'SAR', 'CAD'];
const FREQS: [string, number][] = [
  ['Annually', 1],
  ['Semi-annually', 2],
  ['Quarterly', 4],
  ['Monthly', 12],
  ['Daily', 365],
];

export function CompoundTool() {
  const [currency, setCurrency] = useState('PKR');
  const [principal, setPrincipal] = useState(500000);
  const [monthly, setMonthly] = useState(20000);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(15);
  const [freq, setFreq] = useState(12);
  const [inflation, setInflation] = useState(0);

  const valid =
    principal >= 0 &&
    monthly >= 0 &&
    rate >= 0 &&
    rate <= 100 &&
    years > 0 &&
    years <= 80 &&
    inflation >= 0 &&
    inflation <= 100;

  const res = useMemo(() => {
    if (!valid) return null;
    // Effective monthly growth that is exactly equivalent to compounding `freq` times a year.
    const m = (1 + rate / 100 / freq) ** (freq / 12) - 1;
    const months = Math.round(years * 12);
    let bal = principal;
    let contributed = principal;
    const rows: { year: number; contributed: number; interest: number; balance: number }[] = [];
    for (let i = 1; i <= months; i++) {
      bal = bal * (1 + m) + monthly;
      contributed += monthly;
      if (i % 12 === 0 || i === months) {
        rows.push({
          year: Math.ceil(i / 12),
          contributed,
          interest: bal - contributed,
          balance: bal,
        });
      }
    }
    const simple = principal * (1 + (rate / 100) * years) + monthly * months;
    const real = bal / (1 + inflation / 100) ** years;
    return {
      bal,
      contributed,
      interest: bal - contributed,
      rows,
      real,
      simple,
      apy: ((1 + rate / 100 / freq) ** freq - 1) * 100,
    };
  }, [valid, principal, monthly, rate, years, freq, inflation]);

  const fmt = (n: number) => `${currency} ${Math.round(n).toLocaleString('en-US')}`;
  const num = (set: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(Number(e.target.value));
  const inputCls = 'w-full rounded-md border bg-background px-3 py-2';

  return (
    <Card className="p-5 sm:p-6 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <label className="space-y-1.5">
          <span className="font-medium">Starting amount</span>
          <div className="flex gap-2">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-md border bg-background px-2 py-2"
            >
              {CURRENCIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              value={principal}
              onChange={num(setPrincipal)}
              className={inputCls}
            />
          </div>
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Monthly contribution</span>
          <input
            type="number"
            min={0}
            value={monthly}
            onChange={num(setMonthly)}
            className={inputCls}
          />
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Annual interest rate (%)</span>
          <input
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={rate}
            onChange={num(setRate)}
            className={inputCls}
          />
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Years to grow</span>
          <input
            type="number"
            min={1}
            max={80}
            value={years}
            onChange={num(setYears)}
            className={inputCls}
          />
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Compounding</span>
          <select
            value={freq}
            onChange={(e) => setFreq(Number(e.target.value))}
            className={inputCls}
          >
            {FREQS.map(([name, n]) => (
              <option key={name} value={n}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Expected inflation (%, optional)</span>
          <input
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={inflation}
            onChange={num(setInflation)}
            className={inputCls}
          />
        </label>
      </div>

      {!res ? (
        <p className="text-sm text-red-600">
          Check your inputs: amounts cannot be negative, the rate must be 0–100 and the term 1–80
          years.
        </p>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-3 text-center" aria-live="polite">
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Future value</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">{fmt(res.bal)}</div>
            </div>
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Total you put in</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">{fmt(res.contributed)}</div>
            </div>
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Interest earned</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">{fmt(res.interest)}</div>
            </div>
          </div>
          <div>
            <div
              className="flex h-3 overflow-hidden rounded-full border"
              role="img"
              aria-label="Contributions versus interest"
            >
              <div
                className="bg-primary"
                style={{ width: `${(res.contributed / res.bal) * 100}%` }}
              />
              <div
                className="bg-emerald-500"
                style={{ width: `${(res.interest / res.bal) * 100}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Contributions {Math.round((res.contributed / res.bal) * 100)}% · Interest{' '}
              {Math.round((res.interest / res.bal) * 100)}% · Effective annual yield{' '}
              {res.apy.toFixed(2)}%.
              {inflation > 0
                ? ` After ${inflation}% yearly inflation, the result is worth about ${fmt(res.real)} in today's money.`
                : ''}{' '}
              With simple (non-compounding) interest you would have about {fmt(res.simple)}.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="text-left font-semibold mb-2">
                Growth by year (contributions made at the end of each month)
              </caption>
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2 text-left">Year</th>
                  <th className="p-2 text-right">Total put in</th>
                  <th className="p-2 text-right">Interest so far</th>
                  <th className="p-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {res.rows.map((r) => (
                  <tr key={r.year} className="border-b border-border/40">
                    <td className="p-2">{r.year}</td>
                    <td className="p-2 text-right font-mono">{fmt(r.contributed)}</td>
                    <td className="p-2 text-right font-mono">{fmt(r.interest)}</td>
                    <td className="p-2 text-right font-mono">{fmt(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="text-xs text-muted-foreground">
        This is an illustration with a constant rate, not a forecast. Real returns vary and can be
        negative, and fees and taxes are not included. Calculations happen in your browser.
      </p>
    </Card>
  );
}
