import { describe, expect, it } from 'vitest';
import { renderBlogMarkdown } from '../blog-markdown';

describe('renderBlogMarkdown', () => {
  it('renders numbered corpus headings as anchored H2/H3 elements and returns TOC data', () => {
    const rendered = renderBlogMarkdown(
      [
        '### 1. How QR Codes Work',
        '',
        'Intro.',
        '',
        '#### Error correction',
        '',
        '### 1. How QR Codes Work',
      ].join('\n')
    );

    expect(rendered.headings).toEqual([
      { id: 'how-qr-codes-work', text: '1. How QR Codes Work', level: 2 },
      { id: 'error-correction', text: 'Error correction', level: 3 },
      { id: 'how-qr-codes-work-2', text: '1. How QR Codes Work', level: 2 },
    ]);
    expect(rendered.html).toContain('<h2 id="how-qr-codes-work"');
    expect(rendered.html).toContain('<h3 id="error-correction"');
    expect(rendered.html).toContain('scroll-mt-24');
  });

  it('renders paragraphs, emphasis, inline code, and safe internal/external links', () => {
    const { html } = renderBlogMarkdown(
      'Use **bold**, *italic*, `Version 10`, the [size calculator](/qr-size-calculator), and [DENSO WAVE](https://www.denso-wave.com/en/system/qr/qr30th/).'
    );

    expect(html).toContain('<strong');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<code');
    expect(html).toContain('href="/qr-size-calculator"');
    expect(html).toContain('href="https://www.denso-wave.com/en/system/qr/qr30th/"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('[size calculator]');
  });

  it('renders ordered, unordered, and nested lists as list elements', () => {
    const { html } = renderBlogMarkdown(
      ['- First', '  - Nested', '- Second', '', '1. Choose', '2. Test'].join('\n')
    );

    expect(html).toContain('<ul');
    expect(html).toContain('<ol');
    expect(html).toContain('<li class="leading-7">First<ul');
    expect(html).toContain('>Nested</li>');
    expect(html).not.toContain('- First');
  });

  it('keeps loose ordered lists together so numbering does not restart', () => {
    const { html } = renderBlogMarkdown(
      ['1. First step', '', '2. Second step', '', '3. Third step', '', 'Done.'].join('\n')
    );

    expect(html.match(/<ol/g)).toHaveLength(1);
    expect(html.match(/<li/g)).toHaveLength(3);
    expect(html).toContain('Third step');
  });

  it('preserves a non-one ordered-list start', () => {
    const { html } = renderBlogMarkdown(['3. Third', '4. Fourth'].join('\n'));

    expect(html).toContain('<ol start="3"');
  });

  it('renders tables with scoped headers inside a mobile-safe scroll region', () => {
    const { html } = renderBlogMarkdown(
      [
        '| Level | Approximate restoration |',
        '| --- | --- |',
        '| **L** | About 7% of codewords |',
        '| **H** | About 30% of codewords |',
      ].join('\n')
    );

    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('<table');
    expect(html).toContain('<th scope="col"');
    expect(html).toContain('<td');
    expect(html).not.toContain('| Level |');
  });

  it('renders blockquotes and fenced code without interpreting their contents as HTML', () => {
    const { html } = renderBlogMarkdown(
      ['> A **useful** warning.', '', '```text', '<script>alert(1)</script>', '```'].join('\n')
    );

    expect(html).toContain('<blockquote');
    expect(html).toContain('<pre');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
  });

  it('escapes raw HTML and rejects unsafe link and image targets', () => {
    const { html } = renderBlogMarkdown(
      [
        '<img src=x onerror=alert(1)>',
        '',
        '[Unsafe](javascript:alert(1)), [Backslash](/\\evil.example/phish), and ![Alt](data:text/html;base64,AAAA)',
      ].join('\n')
    );

    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).not.toContain('href="javascript:');
    expect(html).not.toContain('evil.example');
    expect(html).not.toContain('src="data:');
    expect(html).toContain('Unsafe');
    expect(html).toContain('Alt');
  });

  it('keeps heading IDs unique when a numbered heading collides', () => {
    const { headings } = renderBlogMarkdown(['### Foo', '', '### Foo', '', '### Foo 2'].join('\n'));

    expect(headings.map((heading) => heading.id)).toEqual(['foo', 'foo-2', 'foo-2-2']);
  });

  it('renders nested emphasis and parenthesised link destinations', () => {
    const { html } = renderBlogMarkdown(
      '**Bold with *italic* inside** and [reference](https://example.com/wiki/QR_code_(symbol)).'
    );

    expect(html).toContain('<strong');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('href="https://example.com/wiki/QR_code_(symbol)"');
  });

  it('folds indented continuation lines into the previous list item', () => {
    const { html } = renderBlogMarkdown(
      ['- First line', '  continued here', '- Second'].join('\n')
    );

    expect(html.match(/<ul/g)).toHaveLength(1);
    expect(html).toContain('First line continued here');
  });

  it('keeps the existing article pattern readable', () => {
    const { html, headings } = renderBlogMarkdown(
      [
        '### 1. The short answer',
        '',
        'A **static** code carries its payload directly.',
        '',
        '- Keep the quiet zone clear.',
        '- Test the [printed code](/printed-qr-tester).',
      ].join('\n')
    );

    expect(headings).toHaveLength(1);
    expect(html).toContain('A <strong');
    expect(html).toContain('href="/printed-qr-tester"');
    expect(html).not.toContain('###');
  });
});
