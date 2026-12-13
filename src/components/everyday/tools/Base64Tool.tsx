'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function encodeUtf8(text: string, urlSafe: boolean, pad: boolean): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  let out = btoa(bin);
  if (urlSafe) out = out.replace(/\+/g, '-').replace(/\//g, '_');
  if (!pad) out = out.replace(/=+$/, '');
  return out;
}

function decodeToText(input: string): string {
  let s = input.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s))
    throw new Error('Contains characters that are not valid Base64.');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('Hello, QR Studio! مرحبا');
  const [urlSafe, setUrlSafe] = useState(false);
  const [pad, setPad] = useState(true);
  const [copied, setCopied] = useState(false);

  let output = '';
  let error = '';
  try {
    output = input
      ? mode === 'encode'
        ? encodeUtf8(input, urlSafe, pad)
        : decodeToText(input)
      : '';
  } catch (e) {
    error =
      mode === 'decode'
        ? `Could not decode: ${e instanceof Error ? e.message : 'invalid input'} If the data is a file such as an image rather than text, it cannot be shown as text here.`
        : 'Could not encode this text.';
  }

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
      <div role="tablist" aria-label="Mode" className="inline-flex rounded-lg border p-1 text-sm">
        {(['encode', 'decode'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setCopied(false);
            }}
            className={`px-4 py-1.5 rounded-md capitalize ${mode === m ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
          >
            {m}
          </button>
        ))}
      </div>
      <div>
        <label htmlFor="b64-in" className="text-sm font-medium">
          {mode === 'encode' ? 'Text to encode' : 'Base64 to decode'}
        </label>
        <textarea
          id="b64-in"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={5}
          spellCheck={false}
          className="mt-1.5 w-full rounded-md border bg-background p-3 font-mono text-sm"
        />
      </div>
      {mode === 'encode' ? (
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={urlSafe} onChange={() => setUrlSafe((v) => !v)} />
            URL-safe alphabet (- and _)
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={pad} onChange={() => setPad((v) => !v)} />
            Keep = padding
          </label>
        </div>
      ) : null}
      <div aria-live="polite">
        {error ? (
          <p className="text-sm rounded-md border border-red-300 bg-red-50 dark:bg-red-950/30 p-3 text-red-700 dark:text-red-300">
            {error}
          </p>
        ) : output ? (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium">
                Result ({output.length.toLocaleString('en-US')} characters)
              </span>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={copy}>
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setInput(output);
                    setMode(mode === 'encode' ? 'decode' : 'encode');
                  }}
                >
                  Use as input
                </Button>
              </div>
            </div>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-md border bg-muted/30 p-3 text-sm font-mono">
              {output}
            </pre>
          </div>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">
        Text is converted as UTF-8, so accented letters, Urdu, Arabic and emoji round-trip
        correctly. Base64 is an encoding, not encryption: anyone can decode it. Processing stays in
        your browser.
      </p>
    </Card>
  );
}
