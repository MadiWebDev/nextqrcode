import { webcrypto } from 'node:crypto';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PasswordTool } from '../tools/PasswordTool';
import { WordCounterTool } from '../tools/WordCounterTool';
import { EmiTool } from '../tools/EmiTool';
import { PercentageTool } from '../tools/PercentageTool';
import { AgeTool } from '../tools/AgeTool';
import { JsonTool } from '../tools/JsonTool';
import { Base64Tool } from '../tools/Base64Tool';
import { UnitTool } from '../tools/UnitTool';
import { ColorTool } from '../tools/ColorTool';
import { CompoundTool } from '../tools/CompoundTool';
import { TOOL_REGISTRY } from '@/data/tool-registry';
import { content as pw } from '@/content/everyday/password-generator';
import { content as wc } from '@/content/everyday/word-counter';
import { content as emi } from '@/content/everyday/emi-calculator';
import { content as pct } from '@/content/everyday/percentage-calculator';
import { content as age } from '@/content/everyday/age-calculator';
import { content as json } from '@/content/everyday/json-formatter';
import { content as b64 } from '@/content/everyday/base64-encoder-decoder';
import { content as unit } from '@/content/everyday/unit-converter';
import { content as color } from '@/content/everyday/color-converter';
import { content as ci } from '@/content/everyday/compound-interest-calculator';

beforeAll(() => {
  // jsdom lacks Web Crypto getRandomValues in some versions; Node provides it.
  if (!globalThis.crypto?.getRandomValues) {
    vi.stubGlobal('crypto', webcrypto);
  }
});

describe('PasswordTool', () => {
  it('generates a 16-character password with every selected character type', () => {
    render(<PasswordTool />);
    const out = (screen.getByLabelText('Your new password') as HTMLInputElement).value;
    expect(out).toHaveLength(16);
    expect(out).toMatch(/[a-z]/);
    expect(out).toMatch(/[A-Z]/);
    expect(out).toMatch(/[0-9]/);
    expect(out).toMatch(/[^A-Za-z0-9]/);
  });
  it('produces a new value on request', () => {
    render(<PasswordTool />);
    const first = (screen.getByLabelText('Your new password') as HTMLInputElement).value;
    fireEvent.click(screen.getByRole('button', { name: 'New' }));
    expect((screen.getByLabelText('Your new password') as HTMLInputElement).value).not.toBe(first);
  });
});

describe('WordCounterTool', () => {
  it('counts words, sentences and characters', () => {
    render(<WordCounterTool />);
    fireEvent.change(screen.getByLabelText('Type or paste your text'), {
      target: { value: 'Hello world. This is a test!' },
    });
    expect(screen.getByText('Words').previousSibling?.textContent).toBe('6');
    expect(screen.getByText('Sentences').previousSibling?.textContent).toBe('2');
    expect(screen.getByText('Characters').previousSibling?.textContent).toBe('28');
  });
});

describe('EmiTool', () => {
  it('computes the EMI for 2,500,000 at 14% over 5 years', () => {
    render(<EmiTool />);
    expect(screen.getByText('PKR 58,171')).toBeInTheDocument();
    expect(screen.getByText('PKR 990,238')).toBeInTheDocument();
  });
});

describe('PercentageTool', () => {
  it('shows the five default answers', () => {
    render(<PercentageTool />);
    const results = screen.getAllByText(/^= /).map((n) => n.textContent);
    expect(results).toEqual(['= 30', '= 25%', '= +25%', '= 300', '= 100']);
  });
});

describe('AgeTool', () => {
  it('calculates exact age between two dates', () => {
    render(<AgeTool />);
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1995-06-15' } });
    fireEvent.change(screen.getByLabelText('Calculate age on'), {
      target: { value: '2026-12-13' },
    });
    expect(screen.getByText('31 years, 5 months, 28 days')).toBeInTheDocument();
    expect(screen.getByText('Thursday')).toBeInTheDocument();
  });
  it('borrows days across month lengths', () => {
    render(<AgeTool />);
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1990-08-20' } });
    fireEvent.change(screen.getByLabelText('Calculate age on'), {
      target: { value: '2026-03-05' },
    });
    expect(screen.getByText('35 years, 6 months, 13 days')).toBeInTheDocument();
  });
  it('rejects a target date before birth', () => {
    render(<AgeTool />);
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '2000-01-01' } });
    fireEvent.change(screen.getByLabelText('Calculate age on'), {
      target: { value: '1999-01-01' },
    });
    expect(screen.getByText(/must be on or after/)).toBeInTheDocument();
  });
});

describe('JsonTool', () => {
  it('formats valid JSON and reports line/column for invalid JSON', () => {
    render(<JsonTool />);
    fireEvent.click(screen.getByRole('button', { name: 'Format' }));
    expect(document.querySelector('pre')?.textContent).toContain('"name": "QR Studio"');
    fireEvent.change(screen.getByLabelText('Paste JSON'), { target: { value: '{"a": 1,}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Format' }));
    expect(screen.getByText(/Invalid JSON/)).toBeInTheDocument();
  });
});

describe('Base64Tool', () => {
  it('encodes ASCII and round-trips Arabic text through UTF-8', () => {
    render(<Base64Tool />);
    fireEvent.change(screen.getByLabelText('Text to encode'), { target: { value: 'Hello' } });
    expect(screen.getByText('SGVsbG8=')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Text to encode'), { target: { value: 'مرحبا' } });
    expect(screen.getByText('2YXYsdit2KjYpw==')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'decode' }));
    fireEvent.change(screen.getByLabelText('Base64 to decode'), {
      target: { value: '2YXYsdit2KjYpw==' },
    });
    expect(screen.getByText('مرحبا')).toBeInTheDocument();
  });
  it('explains invalid Base64 input', () => {
    render(<Base64Tool />);
    fireEvent.click(screen.getByRole('tab', { name: 'decode' }));
    fireEvent.change(screen.getByLabelText('Base64 to decode'), {
      target: { value: 'not*base64!' },
    });
    expect(screen.getByText(/Could not decode/)).toBeInTheDocument();
  });
});

describe('UnitTool', () => {
  it('converts 1 metre to feet using exact factors', () => {
    render(<UnitTool />);
    expect(screen.getAllByText('3.2808399').length).toBeGreaterThan(0);
  });
});

describe('ColorTool', () => {
  it('converts #2563EB and reports contrast', () => {
    render(<ColorTool />);
    expect(screen.getByText('rgb(37, 99, 235)')).toBeInTheDocument();
    expect(screen.getByText('hsl(221, 83%, 53%)')).toBeInTheDocument();
    expect(screen.getByText(/5\.17:1/)).toBeInTheDocument();
  });
  it('rejects unrecognised colours', () => {
    render(<ColorTool />);
    fireEvent.change(screen.getByPlaceholderText(/#2563EB/), { target: { value: 'banana' } });
    expect(screen.getByText(/not a recognised colour/)).toBeInTheDocument();
  });
});

describe('CompoundTool', () => {
  it('matches the closed-form future value for defaults', () => {
    render(<CompoundTool />);
    const m = 0.1 / 12;
    const n = 180;
    const fv = 500000 * (1 + m) ** n + (20000 * ((1 + m) ** n - 1)) / m;
    // The figure appears in the summary card and again as the final row of the yearly table.
    expect(
      screen.getAllByText(`PKR ${Math.round(fv).toLocaleString('en-US')}`).length
    ).toBeGreaterThanOrEqual(1);
  });
});

describe('content and registry', () => {
  const all = [pw, wc, emi, pct, age, json, b64, unit, color, ci];
  const words = (c: (typeof all)[number]) =>
    [
      c.lead,
      ...c.sections.flatMap((s) => [
        s.title,
        ...s.blocks.flatMap((b) =>
          'text' in b
            ? [b.text]
            : 't' in b && b.t === 'table'
              ? b.rows.flat()
              : (b as { items: string[] }).items
        ),
      ]),
      ...c.faqs.flatMap((f) => [f.q, f.a]),
    ]
      .join(' ')
      .split(/\s+/).length;
  it.each(all.map((c) => [c.path, c] as const))(
    '%s has a substantial guide, 8+ FAQs and unique section ids',
    (_p, c) => {
      expect(words(c)).toBeGreaterThanOrEqual(2800);
      expect(c.faqs.length).toBeGreaterThanOrEqual(8);
      const ids = c.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  );
  it('registers every new tool for related-tools linking', () => {
    for (const c of all)
      expect(TOOL_REGISTRY.some((t) => t.slug === c.path && t.category === 'Everyday Tools')).toBe(
        true
      );
  });
});
