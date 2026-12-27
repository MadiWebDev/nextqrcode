import type { ResumeDoc, SectionKind } from '../schema';

export type LayoutStructure =
  | 'single'
  | 'sidebar-left'
  | 'sidebar-right'
  | 'two-column'
  | 'timeline'
  | 'label-column'
  | 'cards';

export type HeaderStyle =
  | 'left'
  | 'centered'
  | 'band'
  | 'split'
  | 'rule-double'
  | 'monogram'
  | 'photo-left'
  | 'underline-accent';

export type HeadingStyle =
  | 'rule-under'
  | 'band-chip'
  | 'overline'
  | 'side-tab'
  | 'numbered'
  | 'plain-caps'
  | 'boxed'
  | 'dot-leader';

export interface TemplateTokens {
  accent: string;
  palettes: string[];
  ink: string;
  muted: string;
  surface: string;
  headingFont: string;
  bodyFont: string;
  baseSize: number;
  headingSize: number;
  nameSize: number;
  lineHeight: number;
  sectionGap: number;
  entryGap: number;
  bullet: 'disc' | 'dash' | 'arrow' | 'none';
  divider: 'rule' | 'none' | 'dots';
}

export interface TemplateDef {
  id: string;
  name: string;
  profession: string;
  category: string;
  atsSafe: boolean;
  columns: 1 | 2;
  supportsPhoto: boolean;
  supportsRtl: boolean;
  pageSizes: Array<'a4' | 'letter'>;
  layout: LayoutStructure;
  header: HeaderStyle;
  heading: HeadingStyle;
  /**
   * Skills rendering: 'text' (default) joins skills into lines with the
   * level written out; 'bars' draws a bar per leveled skill — always
   * alongside the same written-out level, never instead of it.
   */
  skillsStyle?: 'text' | 'bars';
  tokens: TemplateTokens;
  fontPair?: string;
  sectionOrder: SectionKind[];
  sideSections?: SectionKind[];
  why: string;
  sample: () => ResumeDoc;
}

export function uniquenessKey(t: TemplateDef): string {
  return `${t.layout}|${t.header}|${t.heading}`;
}

export interface Block {
  id: string;
  kind: 'header' | 'section-title' | 'entry-head' | 'rich' | 'skills' | 'tags' | 'table' | 'line';
  sectionId?: string;
  height: number;
  keepWithNext?: boolean;
  breakBefore?: boolean;
  column: 'main' | 'side';
  payload: unknown;
}

export interface Page {
  blocks: Block[];
  height: number;
}

export function paginate(blocks: Block[], pageHeight: number): Page[] {
  const pages: Page[] = [];
  let current: Block[] = [];
  let height = 0;
  const flush = () => {
    if (current.length) pages.push({ blocks: current, height });
    current = [];
    height = 0;
  };
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    let needed = block.height;
    if (block.keepWithNext && i + 1 < blocks.length) {
      needed += blocks[i + 1].height;
    }
    // Manual page break: this block starts a new page. A breakBefore
    // on the very first block is a no-op (no leading empty page).
    if (block.breakBefore && current.length > 0) {
      flush();
    } else if (height > 0 && height + needed > pageHeight) {
      flush();
    }
    current.push(block);
    height += block.height;
  }
  flush();
  return pages.length ? pages : [{ blocks: [], height: 0 }];
}

export function usableHeight(
  pageSize: 'a4' | 'letter',
  margin: 'narrow' | 'normal' | 'wide'
): number {
  const total = pageSize === 'a4' ? 1123 : 1056;
  const m = margin === 'narrow' ? 28 : margin === 'wide' ? 56 : 40;
  return total - m * 2;
}

export function usableWidth(
  pageSize: 'a4' | 'letter',
  margin: 'narrow' | 'normal' | 'wide'
): number {
  const total = pageSize === 'a4' ? 794 : 816;
  const m = margin === 'narrow' ? 28 : margin === 'wide' ? 56 : 40;
  return total - m * 2;
}
