import { describe, expect, it } from 'vitest';
import { getAllArticleMeta, getArticleMetaBySlug } from '../articles';
import { getCategoryHubs, getRelatedArticles } from '../related-articles';
import { isRemoved } from '../seo/indexing-policy';

describe('getRelatedArticles', () => {
  const pool = getAllArticleMeta();

  it('returns 6 related articles, never self, never removed, all real slugs', () => {
    for (const slug of [
      'how-qr-codes-work',
      'qr-code-for-pharmacies',
      'qr-code-for-textile-mills',
      'static-vs-dynamic-qr-codes',
    ]) {
      const current = getArticleMetaBySlug(slug);
      expect(current, slug).toBeDefined();
      const related = getRelatedArticles(current!, pool);
      expect(related).toHaveLength(6);
      const slugs = new Set(pool.map((a) => a.slug));
      for (const r of related) {
        expect(r.slug).not.toBe(slug);
        expect(slugs.has(r.slug)).toBe(true);
        expect(isRemoved(`/blog/${r.slug}`)).toBe(false);
      }
      expect(new Set(related.map((r) => r.slug)).size).toBe(6);
    }
  });

  it('is deterministic across calls', () => {
    const current = getArticleMetaBySlug('how-qr-codes-work')!;
    const a = getRelatedArticles(current, pool).map((r) => r.slug);
    const b = getRelatedArticles(current, pool).map((r) => r.slug);
    expect(a).toEqual(b);
  });

  it('prefers same-category topical neighbours', () => {
    const current = getArticleMetaBySlug('qr-code-sizes-for-printing')!;
    const related = getRelatedArticles(current, pool);
    expect(related.some((r) => r.category === current.category)).toBe(true);
  });

  it('respects the limit', () => {
    const current = getArticleMetaBySlug('how-qr-codes-work')!;
    expect(getRelatedArticles(current, pool, 4)).toHaveLength(4);
  });
});

describe('getCategoryHubs', () => {
  it('covers all categories with counts summing to non-removed articles', () => {
    const pool = getAllArticleMeta();
    const hubs = getCategoryHubs(pool);
    expect(hubs).toHaveLength(4);
    const nonRemoved = pool.filter((a) => !isRemoved(`/blog/${a.slug}`)).length;
    expect(hubs.reduce((sum, h) => sum + h.count, 0)).toBe(nonRemoved);
    for (const hub of hubs) {
      expect(hub.sample.length).toBeGreaterThan(0);
      expect(hub.sample.length).toBeLessThanOrEqual(6);
      for (const a of hub.sample) expect(a.category).toBe(hub.category);
    }
  });
});
