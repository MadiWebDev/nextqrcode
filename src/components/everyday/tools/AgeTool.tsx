'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';

const DAY = 86400000;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parse(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d)
    return null;
  return { y, m: mo - 1, d, t: dt.getTime() };
}
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

export function AgeTool() {
  const [dob, setDob] = useState('1995-06-15');
  const [on, setOn] = useState(todayISO);

  const out = useMemo(() => {
    const a = parse(dob);
    const b = parse(on);
    if (!a || !b) return { error: 'Enter two valid dates.' } as const;
    if (b.t < a.t)
      return { error: 'The "age on" date must be on or after the date of birth.' } as const;

    let years = b.y - a.y;
    let months = b.m - a.m;
    let days = b.d - a.d;
    if (days < 0) {
      months -= 1;
      const pm = b.m === 0 ? 11 : b.m - 1;
      const py = b.m === 0 ? b.y - 1 : b.y;
      days += daysInMonth(py, pm);
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    const totalDays = Math.round((b.t - a.t) / DAY);
    // Next birthday (Feb 29 birthdays are shown on Mar 1 in non-leap years).
    let ny = b.y;
    const bday = (y: number) => {
      const leapDay = a.m === 1 && a.d === 29 && daysInMonth(y, 1) === 28;
      return Date.UTC(y, leapDay ? 2 : a.m, leapDay ? 1 : a.d);
    };
    if (bday(ny) < b.t) ny += 1;
    const nextT = bday(ny);
    const untilNext = Math.round((nextT - b.t) / DAY);
    const nextDate = new Date(nextT);

    return {
      years,
      months,
      days,
      totalMonths: years * 12 + months,
      totalWeeks: Math.floor(totalDays / 7),
      totalDays,
      totalHours: totalDays * 24,
      weekday: WEEKDAYS[new Date(a.t).getUTCDay()],
      untilNext,
      nextWeekday: WEEKDAYS[nextDate.getUTCDay()],
      nextLabel: `${nextDate.getUTCDate()} ${MONTHS[nextDate.getUTCMonth()]} ${nextDate.getUTCFullYear()}`,
      turning: years + (untilNext === 0 ? 0 : 1),
    } as const;
  }, [dob, on]);

  const n = (x: number) => x.toLocaleString('en-US');

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="grid sm:grid-cols-2 gap-4 text-sm">
        <label className="space-y-1.5">
          <span className="font-medium">Date of birth</span>
          <input
            type="date"
            value={dob}
            max={on}
            onChange={(e) => setDob(e.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
        <label className="space-y-1.5">
          <span className="font-medium">Calculate age on</span>
          <input
            type="date"
            value={on}
            onChange={(e) => setOn(e.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
      </div>

      {'error' in out ? (
        <p className="text-sm text-red-600">{out.error}</p>
      ) : (
        <div className="space-y-4" aria-live="polite">
          <div className="rounded-xl border bg-primary/5 p-4 text-center">
            <div className="text-xs text-muted-foreground">Exact age</div>
            <div className="text-2xl sm:text-3xl font-extrabold">
              {out.years} years, {out.months} months, {out.days} days
            </div>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            {(
              [
                ['Total months', n(out.totalMonths)],
                ['Total weeks', n(out.totalWeeks)],
                ['Total days', n(out.totalDays)],
                ['Total hours', n(out.totalHours)],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="rounded-xl border p-3">
                <dd className="font-mono font-bold">{v}</dd>
                <dt className="text-xs text-muted-foreground">{k}</dt>
              </div>
            ))}
          </dl>
          <ul className="text-sm space-y-1.5">
            <li>
              Born on a <strong>{out.weekday}</strong>.
            </li>
            <li>
              Next birthday: <strong>{out.nextLabel}</strong> ({out.nextWeekday}), turning{' '}
              {out.turning}.{' '}
              {out.untilNext === 0
                ? 'That is today!'
                : `${n(out.untilNext)} day${out.untilNext === 1 ? '' : 's'} to go.`}
            </li>
          </ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Uses the Gregorian calendar and counts whole calendar days. Birthdays on 29 February are
        shown on 1 March in non-leap years. Dates stay in your browser.
      </p>
    </Card>
  );
}
