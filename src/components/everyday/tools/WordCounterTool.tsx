'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const STOP = new Set(
  'a an the and or but if then of to in on at by for with from as is are was were be been it its this that these those i you he she we they my your our their me him her us them not no so do does did have has had will would can could should may might than too very just about into over after before'.split(
    ' '
  )
);

const LIMITS: [string, number][] = [
  ['X / Twitter post', 280],
  ['SMS (single segment)', 160],
  ['Meta description', 160],
  ['SEO title tag', 60],
  ['Instagram caption', 2200],
];

function splitWords(text: string): string[] {
  const t = text.trim();
  if (!t) return [];
  const Seg = (
    Intl as unknown as {
      Segmenter?: new (
        l?: string,
        o?: object
      ) => { segment(s: string): Iterable<{ segment: string; isWordLike?: boolean }> };
    }
  ).Segmenter;
  if (Seg) {
    const out: string[] = [];
    for (const s of new Seg(undefined, { granularity: 'word' }).segment(t)) {
      if (s.isWordLike) out.push(s.segment);
    }
    return out;
  }
  return t.split(/\s+/).filter(Boolean);
}

export function WordCounterTool() {
  const [text, setText] = useState('');
  const [skipStop, setSkipStop] = useState(true);

  const stats = useMemo(() => {
    const words = splitWords(text);
    const chars = Array.from(text).length;
    const charsNoSpace = Array.from(text.replace(/\s/g, '')).length;
    const sentences = (text.match(/[^.!?۔؟]+[.!?۔؟]+|[^.!?۔؟]+$/g) || []).filter((s) =>
      s.trim()
    ).length;
    const paragraphs = text.split(/\n\s*\n/).filter((s) => s.trim()).length;
    const lines = text ? text.split('\n').length : 0;
    const freq = new Map<string, number>();
    for (const w of words) {
      const k = w.toLowerCase();
      if (k.length < 2 || /^\d+$/.test(k)) continue;
      if (skipStop && STOP.has(k)) continue;
      freq.set(k, (freq.get(k) || 0) + 1);
    }
    const top = [...freq.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8);
    const avgWord = words.length
      ? words.reduce((n, w) => n + Array.from(w).length, 0) / words.length
      : 0;
    return { words: words.length, chars, charsNoSpace, sentences, paragraphs, lines, top, avgWord };
  }, [text, skipStop]);

  const minutes = (n: number, wpm: number) => {
    if (!n) return '0 sec';
    const m = n / wpm;
    return m < 1 ? `${Math.max(1, Math.round(m * 60))} sec` : `${m.toFixed(1)} min`;
  };

  const cells: [string, string | number][] = [
    ['Words', stats.words],
    ['Characters', stats.chars],
    ['No spaces', stats.charsNoSpace],
    ['Sentences', stats.sentences],
    ['Paragraphs', stats.paragraphs],
    ['Lines', stats.lines],
    ['Reading time', minutes(stats.words, 238)],
    ['Speaking time', minutes(stats.words, 140)],
  ];

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div>
        <label htmlFor="wc-text" className="text-sm font-medium">
          Type or paste your text
        </label>
        <textarea
          id="wc-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          placeholder="Start typing or paste text here. Counts update as you type."
          className="mt-1.5 w-full rounded-md border bg-background p-3 text-base leading-relaxed"
        />
        <div className="mt-2 flex gap-2">
          <Button type="button" variant="secondary" onClick={() => setText('')}>
            Clear
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              try {
                setText(await navigator.clipboard.readText());
              } catch {
                /* clipboard permission denied */
              }
            }}
          >
            Paste
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cells.map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-primary/5 p-3 text-center">
            <dd className="text-xl sm:text-2xl font-bold font-mono">{v}</dd>
            <dt className="text-xs text-muted-foreground mt-0.5">{k}</dt>
          </div>
        ))}
      </dl>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <h3 className="font-semibold text-sm mb-2">Character limits</h3>
          <ul className="space-y-1.5 text-sm">
            {LIMITS.map(([name, max]) => {
              const left = max - stats.chars;
              return (
                <li key={name} className="flex justify-between gap-2">
                  <span>{name}</span>
                  <span className={left < 0 ? 'text-red-600 font-medium' : 'text-muted-foreground'}>
                    {left >= 0 ? `${left} left` : `${-left} over`} of {max}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-sm">Most used words</h3>
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input type="checkbox" checked={skipStop} onChange={() => setSkipStop((v) => !v)} />
              Skip common words
            </label>
          </div>
          {stats.top.length ? (
            <ul className="space-y-1 text-sm">
              {stats.top.map(([w, n]) => (
                <li key={w} className="flex justify-between">
                  <span className="font-mono">{w}</span>
                  <span className="text-muted-foreground">
                    {n} · {((n / Math.max(1, stats.words)) * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Add some text to see word frequency.</p>
          )}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Your text stays in this browser tab and is never uploaded. Reading time assumes 238 words
        per minute and speaking time 140.
      </p>
    </Card>
  );
}
