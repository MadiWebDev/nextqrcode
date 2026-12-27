import { describe, it, expect } from 'vitest';
import {
  TEMPLATE_META,
  TEMPLATE_IDS,
  isAtsFriendly,
  loadAllTemplates,
} from '../templates/registry';
import { flattenBlocks } from '../exports/text';
import { sectionHasContent } from '../templates/build-blocks';

describe('M3: gallery metadata + ATS-friendly label', () => {
  it('static gallery metadata matches every template def', async () => {
    const defs = await loadAllTemplates();
    expect(TEMPLATE_META.length).toBe(TEMPLATE_IDS.length);
    for (const def of defs) {
      const meta = TEMPLATE_META.find((m) => m.id === def.id);
      expect(meta, def.id).toBeTruthy();
      expect(meta!.columns).toBe(def.columns);
      expect(meta!.layout).toBe(def.layout);
      expect(meta!.supportsPhoto).toBe(def.supportsPhoto);
      expect(meta!.atsFriendly).toBe(isAtsFriendly(def));
    }
  });

  it('ATS-friendly means single-column single layout, nothing else', () => {
    expect(isAtsFriendly({ columns: 1, layout: 'single' })).toBe(true);
    expect(isAtsFriendly({ columns: 2, layout: 'sidebar-left' })).toBe(false);
    expect(isAtsFriendly({ columns: 2, layout: 'two-column' })).toBe(false);
    expect(isAtsFriendly({ columns: 1, layout: 'label-column' })).toBe(false);
    expect(isAtsFriendly({ columns: 1, layout: 'timeline' })).toBe(false);
    expect(isAtsFriendly({ columns: 1, layout: 'cards' })).toBe(false);
    // Was hand-flagged atsSafe while using a label-column layout.
    const gov = TEMPLATE_META.find((m) => m.id === 'government-applicant');
    expect(gov!.atsFriendly).toBe(false);
    for (const m of TEMPLATE_META) {
      if (m.atsFriendly) {
        expect(m.columns, m.id).toBe(1);
        expect(m.layout, m.id).toBe('single');
      }
    }
  });

  it('ATS-friendly templates extract sections in document order', async () => {
    const defs = await loadAllTemplates();
    for (const def of defs.filter((d) => isAtsFriendly(d))) {
      const doc = def.sample();
      const expected = doc.sections
        .filter((s) => s.visible && sectionHasContent(s))
        .map((s) => s.title);
      const headings = flattenBlocks(doc, def)
        .filter((l) => l.kind === 'heading')
        .map((l) => l.text);
      expect(headings, def.id).toEqual(expected);
    }
  });
});
