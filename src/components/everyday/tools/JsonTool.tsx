'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SAMPLE =
  '{"name":"QR Studio","tools":["json","base64"],"free":true,"stats":{"count":10,"rating":null}}';

/** Turn a JSON.parse error into a line and column, when the engine reports a position. */
function locate(text: string, message: string): string {
  const m = /position (\d+)/i.exec(message);
  if (!m) return message;
  const pos = Number(m[1]);
  const before = text.slice(0, pos);
  const line = before.split('\n').length;
  const col = pos - before.lastIndexOf('\n');
  return `${message} (line ${line}, column ${col})`;
}

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, val]) => [k, sortKeys(val)])
    );
  }
  return v;
}

function depthOf(v: unknown): number {
  if (Array.isArray(v)) return 1 + Math.max(0, ...v.map(depthOf));
  if (v && typeof v === 'object')
    return 1 + Math.max(0, ...Object.values(v as object).map(depthOf));
  return 0;
}

function countKeys(v: unknown): number {
  if (Array.isArray(v)) return v.reduce((n: number, x) => n + countKeys(x), 0);
  if (v && typeof v === 'object')
    return Object.entries(v as object).reduce((n, [, x]) => n + 1 + countKeys(x), 0);
  return 0;
}

export function JsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sorted, setSorted] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [copied, setCopied] = useState(false);

  const run = (mode: 'format' | 'minify' | 'validate') => {
    setCopied(false);
    try {
      let value: unknown = JSON.parse(input);
      if (sorted) value = sortKeys(value);
      setError('');
      const kind = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
      setInfo(
        `Valid JSON · top-level ${kind} · ${countKeys(value)} keys · depth ${depthOf(value)} · ${new Blob([input]).size} bytes in`
      );
      if (mode === 'validate') {
        setOutput('');
        return;
      }
      const space = indent === 'tab' ? '\t' : Number(indent);
      setOutput(mode === 'minify' ? JSON.stringify(value) : JSON.stringify(value, null, space));
    } catch (e) {
      setOutput('');
      setInfo('');
      setError(locate(input, e instanceof Error ? e.message : 'Invalid JSON'));
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div>
        <label htmlFor="json-in" className="text-sm font-medium">
          Paste JSON
        </label>
        <textarea
          id="json-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={8}
          spellCheck={false}
          className="mt-1.5 w-full rounded-md border bg-background p-3 font-mono text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Button type="button" onClick={() => run('format')}>
          Format
        </Button>
        <Button type="button" variant="secondary" onClick={() => run('minify')}>
          Minify
        </Button>
        <Button type="button" variant="secondary" onClick={() => run('validate')}>
          Validate
        </Button>
        <label className="flex items-center gap-1.5 ml-2">
          Indent
          <select
            value={indent}
            onChange={(e) => setIndent(e.target.value as '2' | '4' | 'tab')}
            className="rounded-md border bg-background px-2 py-1"
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </label>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input type="checkbox" checked={sorted} onChange={() => setSorted((v) => !v)} />
          Sort keys A–Z
        </label>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setInput('');
            setOutput('');
            setError('');
            setInfo('');
          }}
        >
          Clear
        </Button>
      </div>

      <div aria-live="polite" className="text-sm">
        {error ? (
          <p className="rounded-md border border-red-300 bg-red-50 dark:bg-red-950/30 p-3 text-red-700 dark:text-red-300">
            Invalid JSON: {error}
          </p>
        ) : null}
        {info ? <p className="text-emerald-700 dark:text-emerald-400">{info}</p> : null}
      </div>

      {output ? (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium">Result</span>
            <Button type="button" variant="secondary" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
          <pre className="max-h-96 overflow-auto rounded-md border bg-muted/30 p-3 text-sm font-mono">
            {output}
          </pre>
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        Parsing and formatting happen in your browser. Your data is not uploaded.
      </p>
    </Card>
  );
}
