'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/',
};
const AMBIGUOUS = /[Il1O0o|`'"]/g;

/** Uniform random integer in [0, max) using rejection sampling (no modulo bias). */
function randInt(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

function generate(length: number, pools: string[]): string {
  if (pools.length === 0) return '';
  const all = pools.join('');
  const out: string[] = pools.map((pool) => pool[randInt(pool.length)]);
  while (out.length < length) out.push(all[randInt(all.length)]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, length).join('');
}

function formatDuration(seconds: number): string {
  if (seconds < 1) return 'less than a second';
  const units: [string, number][] = [
    ['years', 31557600],
    ['days', 86400],
    ['hours', 3600],
    ['minutes', 60],
  ];
  for (const [name, size] of units) {
    if (seconds >= size) {
      const v = seconds / size;
      if (name === 'years' && v >= 1e9) return 'billions of years or more';
      if (name === 'years' && v >= 1e6) return `${(v / 1e6).toFixed(1)} million years`;
      return `${v >= 100 ? Math.round(v).toLocaleString() : v.toFixed(1)} ${name}`;
    }
  }
  return `${Math.round(seconds)} seconds`;
}

export function PasswordTool() {
  const [length, setLength] = useState(16);
  const [opts, setOpts] = useState({
    lower: true,
    upper: true,
    digits: true,
    symbols: true,
    noAmbiguous: false,
  });
  const [nonce, setNonce] = useState(0);
  const [copied, setCopied] = useState(false);
  // false during server render and hydration, true in the browser, so random output never mismatches.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const pools = useMemo(() => {
    const strip = (s: string) => (opts.noAmbiguous ? s.replace(AMBIGUOUS, '') : s);
    return (['lower', 'upper', 'digits', 'symbols'] as const)
      .filter((k) => opts[k])
      .map((k) => strip(SETS[k]));
  }, [opts]);

   
  const password = useMemo(
    () => (mounted ? generate(length, pools) : ''),
    [mounted, length, pools, nonce]
  );

  const regenerate = () => {
    setNonce((n) => n + 1);
    setCopied(false);
  };

  const poolSize = new Set(pools.join('')).size;
  const bits = poolSize > 1 ? length * Math.log2(poolSize) : 0;
  const fastSeconds = bits ? 2 ** (bits - 1) / 1e10 : 0;
  const verdict = bits >= 100 ? 'Excellent' : bits >= 75 ? 'Strong' : bits >= 55 ? 'Fair' : 'Weak';
  const verdictColor =
    bits >= 100
      ? 'text-emerald-600'
      : bits >= 75
        ? 'text-green-600'
        : bits >= 55
          ? 'text-amber-600'
          : 'text-red-600';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const toggle = (k: keyof typeof opts) => setOpts((o) => ({ ...o, [k]: !o[k] }));

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div>
        <label htmlFor="pw-out" className="text-sm font-medium">
          Your new password
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="pw-out"
            readOnly
            value={password}
            className="flex-1 min-w-0 rounded-md border bg-background px-3 py-2.5 font-mono text-base sm:text-lg tracking-wide"
          />
          <Button type="button" onClick={copy} variant="secondary">
            {copied ? 'Copied' : 'Copy'}
          </Button>
          <Button type="button" onClick={regenerate}>
            New
          </Button>
        </div>
        {pools.length === 0 ? (
          <p className="mt-2 text-sm text-red-600">Select at least one character type.</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="pw-len" className="text-sm font-medium">
          Length: <span className="font-mono">{length}</span> characters
        </label>
        <input
          id="pw-len"
          type="range"
          min={8}
          max={64}
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
          className="w-full mt-2"
        />
      </div>

      <fieldset className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        <legend className="sr-only">Character types</legend>
        {(
          [
            ['lower', 'Lowercase (a–z)'],
            ['upper', 'Uppercase (A–Z)'],
            ['digits', 'Digits (0–9)'],
            ['symbols', 'Symbols (!@#…)'],
            ['noAmbiguous', 'Avoid look-alikes (Il1O0)'],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={opts[k]} onChange={() => toggle(k)} />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="rounded-xl border bg-primary/5 p-4 text-sm space-y-1.5" aria-live="polite">
        <p>
          Strength: <strong className={verdictColor}>{verdict}</strong> — about{' '}
          <span className="font-mono">{bits.toFixed(0)}</span> bits of entropy
        </p>
        <p className="text-muted-foreground">
          Average time to guess offline at 10 billion guesses per second (a fast, unsalted hash):{' '}
          <strong>{formatDuration(fastSeconds)}</strong>. Real services use slower hashing, so this
          is a cautious estimate.
        </p>
        <p className="text-muted-foreground">
          Passwords are created in your browser with the Web Crypto API and are never sent to a
          server.
        </p>
      </div>
    </Card>
  );
}
