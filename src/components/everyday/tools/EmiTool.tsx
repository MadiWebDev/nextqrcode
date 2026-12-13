'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';

const CURRENCIES = ['PKR', 'USD', 'GBP', 'EUR', 'AED', 'INR', 'SAR', 'CAD'];

interface Row {
  month: number;
  interest: number;
  principal: number;
  balance: number;
}

function schedule(principal: number, annualPct: number, months: number, extra: number) {
  const r = annualPct / 12 / 100;
  const emi =
    r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  const rows: Row[] = [];
  let bal = principal;
  let totalInterest = 0;
  for (let m = 1; m <= months && bal > 0.005; m++) {
    const interest = bal * r;
    let pay = emi + extra;
    let princ = pay - interest;
    if (princ > bal) {
      princ = bal;
      pay = princ + interest;
    }
    bal -= princ;
    totalInterest += interest;
    rows.push({ month: m, interest, principal: princ, balance: Math.max(0, bal) });
  }
  return { emi, rows, totalInterest };
}

export function EmiTool() {
  const [currency, setCurrency] = useState('PKR');
  const [amount, setAmount] = useState(2500000);
  const [rate, setRate] = useState(14);
  const [tenure, setTenure] = useState(5);
  const [unit, setUnit] = useState<'years' | 'months'>('years');
  const [extra, setExtra] = useState(0);
  const [showAll, setShowAll] = useState(false);

  const months = Math.max(1, Math.round(unit === 'years' ? tenure * 12 : tenure));
  const valid = amount > 0 && rate >= 0 && rate <= 100 && tenure > 0 && months <= 600;

  const result = useMemo(
    () => (valid ? schedule(amount, rate, months, Math.max(0, extra)) : null),
    [valid, amount, rate, months, extra]
  );
  const base = useMemo(
    () => (valid ? schedule(amount, rate, months, 0) : null),
    [valid, amount, rate, months]
  );

  const fmt = (n: number) => `${currency} ${Math.round(n).toLocaleString('en-US')}`;
  const total = result ? amount + result.totalInterest : 0;
  const principalPct = result ? Math.round((amount / total) * 100) : 0;

  const yearly = useMemo(() => {
    if (!result) return [];
    const out: { year: number; principal: number; interest: number; balance: number }[] = [];
    result.rows.forEach((r) => {
      const y = Math.ceil(r.month / 12);
      let o = out[y - 1];
      if (!o) {
        o = { year: y, principal: 0, interest: 0, balance: 0 };
        out[y - 1] = o;
      }
      o.principal += r.principal;
      o.interest += r.interest;
      o.balance = r.balance;
    });
    return out;
  }, [result]);

  const num = (setter: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setter(Number(e.target.value));

  return (
    <Card className="p-5 sm:p-6 space-y-6">
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <label className="space-y-1.5">
          <span className="font-medium">Loan amount</span>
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
              value={amount}
              onChange={num(setAmount)}
              className="flex-1 min-w-0 rounded-md border bg-background px-3 py-2"
            />
          </div>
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
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Loan term</span>
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              value={tenure}
              onChange={num(setTenure)}
              className="flex-1 min-w-0 rounded-md border bg-background px-3 py-2"
            />
            <select
              aria-label="Term unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'years' | 'months')}
              className="rounded-md border bg-background px-2 py-2"
            >
              <option value="years">years</option>
              <option value="months">months</option>
            </select>
          </div>
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Extra payment each month (optional)</span>
          <input
            type="number"
            min={0}
            value={extra}
            onChange={num(setExtra)}
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
      </div>

      {!valid || !result || !base ? (
        <p className="text-sm text-red-600">
          Enter a loan amount above zero, a rate between 0 and 100, and a term of up to 600 months.
        </p>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-3 text-center" aria-live="polite">
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Monthly instalment (EMI)</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">{fmt(result.emi)}</div>
            </div>
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Total interest</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">
                {fmt(result.totalInterest)}
              </div>
            </div>
            <div className="rounded-xl border bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Total repayment</div>
              <div className="text-xl sm:text-2xl font-bold font-mono">{fmt(total)}</div>
            </div>
          </div>

          <div>
            <div
              className="flex h-3 overflow-hidden rounded-full border"
              role="img"
              aria-label={`Principal ${principalPct}%, interest ${100 - principalPct}%`}
            >
              <div className="bg-primary" style={{ width: `${principalPct}%` }} />
              <div className="bg-amber-400" style={{ width: `${100 - principalPct}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Principal {principalPct}% · Interest {100 - principalPct}%
              {extra > 0
                ? ` · With the extra payment you finish in ${result.rows.length} months instead of ${months} and save ${fmt(base.totalInterest - result.totalInterest)} in interest.`
                : ''}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="text-left font-semibold mb-2">Repayment schedule by year</caption>
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2 text-left">Year</th>
                  <th className="p-2 text-right">Principal paid</th>
                  <th className="p-2 text-right">Interest paid</th>
                  <th className="p-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {yearly.map((y) => (
                  <tr key={y.year} className="border-b border-border/40">
                    <td className="p-2">{y.year}</td>
                    <td className="p-2 text-right font-mono">{fmt(y.principal)}</td>
                    <td className="p-2 text-right font-mono">{fmt(y.interest)}</td>
                    <td className="p-2 text-right font-mono">{fmt(y.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-sm text-primary hover:underline"
          >
            {showAll ? 'Hide monthly schedule' : 'Show monthly schedule'}
          </button>
          {showAll ? (
            <div className="overflow-x-auto max-h-80 overflow-y-auto border rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 sticky top-0">
                  <tr>
                    <th className="p-2 text-left">Month</th>
                    <th className="p-2 text-right">Principal</th>
                    <th className="p-2 text-right">Interest</th>
                    <th className="p-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((r) => (
                    <tr key={r.month} className="border-b border-border/30">
                      <td className="p-2">{r.month}</td>
                      <td className="p-2 text-right font-mono">{fmt(r.principal)}</td>
                      <td className="p-2 text-right font-mono">{fmt(r.interest)}</td>
                      <td className="p-2 text-right font-mono">{fmt(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}
      <p className="text-xs text-muted-foreground">
        Estimates use the standard reducing-balance method with monthly compounding. Your
        lender&apos;s figures can differ because of processing fees, insurance, rounding, day-count
        conventions and variable rates. Calculations happen in your browser.
      </p>
    </Card>
  );
}
