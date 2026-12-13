/**
 * blog-markdown.ts — a deliberately small, safe Markdown renderer for the
 * trusted article corpus.
 *
 * The blog previously used a handful of regex replacements. That left
 * links, lists, and tables as literal Markdown and interpolated article
 * text into HTML without escaping. This renderer supports only the block
 * and inline forms used by the corpus (headings, paragraphs, lists,
 * blockquotes, fenced code, tables, emphasis, inline code, links, and
 * images), escapes all source text, and allow-lists link/image targets.
 * It intentionally does not support raw HTML.
 */

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface RenderedBlogMarkdown {
  html: string;
  headings: BlogHeading[];
}

const HEADING_RE = /^(#{2,4})\s+(.+?)\s*#*\s*$/;
const UNORDERED_ITEM_RE = /^(\s*)[-*]\s+(.+)$/;
const ORDERED_ITEM_RE = /^(\s*)(\d+)[.)]\s+(.+)$/;
const TABLE_SEPARATOR_RE = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripInlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugifyHeading(value: string): string {
  const withoutNumbering = value.replace(/^\d+(?:\.\d+)*[.)]?\s+/, '');
  const slug = withoutNumbering
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

function isSafeHref(href: string): boolean {
  const value = href.trim();
  if (!value || /[\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith('#')) return /^#[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/.test(value);
  if (value.startsWith('/')) return !value.startsWith('//') && !/[\s<>"']/.test(value);
  return /^(https?:\/\/|mailto:|tel:)/i.test(value) && !/[\s<>"']/.test(value);
}

function isSafeImageSrc(src: string): boolean {
  const value = src.trim();
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return false;
  return (
    ((value.startsWith('/') && !value.startsWith('//')) || /^https:\/\//i.test(value)) &&
    !/[\s<>"']/.test(value)
  );
}

/**
 * Render the inline subset. Source text is tokenised before escaping so
 * code spans and link destinations cannot inject markup or attributes.
 */
function renderInline(value: string): string {
  const tokenRe =
    /(`[^`\n]+`|!\[[^\]]*\]\((?:[^()\s]|\([^()\s]*\))+(?:\s+"[^"]*")?\)|\[[^\]]+\]\((?:[^()\s]|\([^()\s]*\))+(?:\s+"[^"]*")?\)|\*\*(?:[^*]|\*(?!\*))+\*\*|\*[^*\n]+\*)/g;
  let html = '';
  let lastIndex = 0;

  for (const match of value.matchAll(tokenRe)) {
    const token = match[0];
    const index = match.index ?? 0;
    html += escapeHtml(value.slice(lastIndex, index));

    if (token.startsWith('`')) {
      html += `<code class="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] break-words">${escapeHtml(token.slice(1, -1))}</code>`;
    } else if (token.startsWith('![')) {
      const image = token.match(/^!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)$/);
      if (image && isSafeImageSrc(image[2])) {
        html += `<img src="${escapeHtml(image[2])}" alt="${escapeHtml(image[1])}" loading="lazy" class="my-4 h-auto max-w-full rounded-xl" />`;
      } else {
        html += escapeHtml(image?.[1] ?? token);
      }
    } else if (token.startsWith('[')) {
      const link = token.match(/^\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)$/);
      if (link && isSafeHref(link[2])) {
        const external = /^https?:\/\//i.test(link[2]);
        const rel = external ? ' rel="noopener noreferrer"' : '';
        html += `<a href="${escapeHtml(link[2])}"${rel} class="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">${renderInline(link[1])}</a>`;
      } else {
        html += escapeHtml(link?.[1] ?? token);
      }
    } else if (token.startsWith('**')) {
      html += `<strong class="font-semibold text-foreground">${renderInline(token.slice(2, -2))}</strong>`;
    } else {
      html += `<em>${renderInline(token.slice(1, -1))}</em>`;
    }

    lastIndex = index + token.length;
  }

  html += escapeHtml(value.slice(lastIndex));
  return html;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableStart(lines: string[], index: number): boolean {
  return (
    index + 1 < lines.length &&
    lines[index].includes('|') &&
    TABLE_SEPARATOR_RE.test(lines[index + 1])
  );
}

interface ListItem {
  indent: number;
  ordered: boolean;
  number?: number;
  text: string;
}

function parseListItem(line: string): ListItem | null {
  const unordered = line.match(UNORDERED_ITEM_RE);
  if (unordered) {
    return { indent: unordered[1].replace(/\t/g, '  ').length, ordered: false, text: unordered[2] };
  }
  const ordered = line.match(ORDERED_ITEM_RE);
  if (ordered) {
    return {
      indent: ordered[1].replace(/\t/g, '  ').length,
      ordered: true,
      number: Number(ordered[2]),
      text: ordered[3],
    };
  }
  return null;
}

function renderList(items: ListItem[], start: number, baseIndent: number): [string, number] {
  const ordered = items[start].ordered;
  const tag = ordered ? 'ol' : 'ul';
  const classes = ordered
    ? 'my-4 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary'
    : 'my-4 list-disc space-y-2 pl-6 marker:text-primary';
  const startAttribute =
    ordered && items[start].number && items[start].number !== 1
      ? ` start="${items[start].number}"`
      : '';
  let html = `<${tag}${startAttribute} class="${classes}">`;
  let index = start;

  while (index < items.length) {
    const item = items[index];
    if (item.indent < baseIndent || item.ordered !== ordered) break;
    if (item.indent > baseIndent) break;

    html += `<li class="leading-7">${renderInline(item.text)}`;
    index += 1;

    while (index < items.length && items[index].indent > baseIndent) {
      const [nestedHtml, nextIndex] = renderList(items, index, items[index].indent);
      html += nestedHtml;
      index = nextIndex;
    }

    html += '</li>';
  }

  html += `</${tag}>`;
  return [html, index];
}

function isBlockStart(lines: string[], index: number): boolean {
  const line = lines[index];
  return (
    HEADING_RE.test(line) ||
    /^```/.test(line.trim()) ||
    /^>\s?/.test(line) ||
    parseListItem(line) !== null ||
    /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line) ||
    isTableStart(lines, index)
  );
}

export function renderBlogMarkdown(markdown: string): RenderedBlogMarkdown {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const headings: BlogHeading[] = [];
  const usedIds = new Set<string>();
  const blocks: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const fence = line.trim().match(/^```([A-Za-z0-9_-]+)?\s*$/);
    if (fence) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !/^```\s*$/.test(lines[index].trim())) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const language = fence[1] ? ` data-language="${escapeHtml(fence[1])}"` : '';
      blocks.push(
        `<pre class="my-5 max-w-full overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-100"><code${language}>${escapeHtml(codeLines.join('\n'))}</code></pre>`
      );
      continue;
    }

    const heading = line.match(HEADING_RE);
    if (heading) {
      const level = heading[1].length === 4 ? 3 : 2;
      const text = stripInlineMarkdown(heading[2]);
      const baseId = slugifyHeading(text);
      let id = baseId;
      let suffix = 2;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(id);
      headings.push({ id, text, level });
      const classes =
        level === 2
          ? 'mt-10 mb-4 scroll-mt-24 text-xl font-bold tracking-tight text-foreground first:mt-0 sm:text-2xl'
          : 'mt-7 mb-3 scroll-mt-24 text-lg font-semibold tracking-tight text-foreground';
      blocks.push(
        `<h${level} id="${id}" class="${classes}">${renderInline(heading[2])}</h${level}>`
      );
      index += 1;
      continue;
    }

    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push('<hr class="my-8 border-border/70" />');
      index += 1;
      continue;
    }

    if (isTableStart(lines, index)) {
      const headers = splitTableRow(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].trim() && lines[index].includes('|')) {
        rows.push(splitTableRow(lines[index]));
        index += 1;
      }
      const head = headers
        .map(
          (cell) =>
            `<th scope="col" class="border-b border-border bg-muted/60 px-4 py-3 text-left font-semibold text-foreground">${renderInline(cell)}</th>`
        )
        .join('');
      const body = rows
        .map(
          (row) =>
            `<tr class="border-b border-border/60 last:border-0">${headers
              .map(
                (_, cellIndex) =>
                  `<td class="px-4 py-3 align-top leading-6">${renderInline(row[cellIndex] ?? '')}</td>`
              )
              .join('')}</tr>`
        )
        .join('');
      blocks.push(
        `<div class="my-6 max-w-full overflow-x-auto rounded-xl border border-border" tabindex="0" role="region" aria-label="Scrollable table"><table class="w-full min-w-[36rem] border-collapse text-left text-sm"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
      );
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^>\s?/, ''));
        index += 1;
      }
      const paragraphs = quoteLines
        .join('\n')
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.replace(/\n/g, ' ').trim())
        .filter(Boolean)
        .map((paragraph) => `<p class="leading-7">${renderInline(paragraph)}</p>`)
        .join('');
      blocks.push(
        `<blockquote class="my-6 space-y-3 border-l-4 border-primary/50 bg-primary/5 px-5 py-4 text-foreground">${paragraphs}</blockquote>`
      );
      continue;
    }

    if (parseListItem(line)) {
      const items: ListItem[] = [];
      while (index < lines.length) {
        const item = parseListItem(lines[index]);
        if (item) {
          items.push(item);
          index += 1;
          continue;
        }
        // Loose lists (blank lines between items) are common in the
        // corpus. Keep them as one list so ordered numbering does not
        // restart at 1 for every item.
        if (/^\s{2,}\S/.test(lines[index]) && items.length > 0) {
          items[items.length - 1].text += ` ${lines[index].trim()}`;
          index += 1;
          continue;
        }
        if (!lines[index].trim()) {
          let lookahead = index + 1;
          while (lookahead < lines.length && !lines[lookahead].trim()) lookahead += 1;
          if (lookahead < lines.length && parseListItem(lines[lookahead])) {
            index = lookahead;
            continue;
          }
        }
        break;
      }
      let listIndex = 0;
      while (listIndex < items.length) {
        const [listHtml, nextIndex] = renderList(items, listIndex, items[listIndex].indent);
        blocks.push(listHtml);
        listIndex = nextIndex;
      }
      continue;
    }

    const paragraphLines = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines, index)) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    blocks.push(
      `<p class="my-4 text-base leading-7">${renderInline(paragraphLines.join(' '))}</p>`
    );
  }

  return { html: blocks.join('\n'), headings };
}
