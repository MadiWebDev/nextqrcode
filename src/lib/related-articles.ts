/**
 * related-articles.ts — deterministic related-guide selection for blog
 * article pages (indexing-recovery internal-linking batch, 2026-12-21).
 *
 * Why: article pages previously linked only to the homepage tool CTA, so
 * deep articles depended on blog-index pagination (24/page) and the HTML
 * sitemap for discovery. A related block gives every article contextual
 * inlinks from topically nearest neighbours.
 *
 * Scoring is pure and deterministic: same category bonus plus weighted
 * token overlap across slug, primary keyword and title. No randomness,
 * no dates-as-ranking (updatedAt only breaks exact score ties), so the
 * rendered links are stable between builds.
 */
import type { ArticleMeta } from './articles';
import { isRemoved } from './seo/indexing-policy';

const STOPWORDS = new Set([
  'qr', 'code', 'codes', 'the', 'and', 'for', 'with', 'how', 'what',
  'your', 'you', 'are', 'from', 'that', 'this', 'guide', 'complete',
  'using', 'use', 'best', 'vs', 'a', 'an', 'in', 'on', 'of', 'to',
]);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2 && !STOPWORDS.has(t)),
  );
}

function articleTokens(article: ArticleMeta): Set<string> {
  const out = tokens(article.slug);
  for (const t of tokens(article.primaryKeyword)) out.add(t);
  for (const t of tokens(article.title)) out.add(t);
  return out;
}

/**
 * Pick up to `limit` genuinely related articles for `current` from `pool`:
 * never the article itself, never a policy-removed (410) article, only
 * slugs present in the pool. Ordered by score desc, then most recently
 * updated, then slug asc — fully deterministic.
 */
// Document-frequency cache keyed by pool identity: IDF weighting stops
// generic-token articles becoming link hubs (measured max 83 inlinks
// unweighted) and spreads inlinks toward genuinely topical neighbours.
const dfCache = new WeakMap<readonly ArticleMeta[], Map<string, number>>();

function tokenWeights(pool: readonly ArticleMeta[]): Map<string, number> {
  let df = dfCache.get(pool);
  if (!df) {
    df = new Map();
    for (const article of pool) {
      for (const t of articleTokens(article)) df.set(t, (df.get(t) ?? 0) + 1);
    }
    dfCache.set(pool, df);
  }
  const weights = new Map<string, number>();
  for (const [t, count] of df) weights.set(t, Math.log(pool.length / count));
  return weights;
}

export function getRelatedArticles(
  current: ArticleMeta,
  pool: readonly ArticleMeta[],
  limit = 6,
): ArticleMeta[] {
  const currentTokens = articleTokens(current);
  const weights = tokenWeights(pool);
  const scored: { article: ArticleMeta; score: number }[] = [];

  for (const candidate of pool) {
    if (candidate.slug === current.slug) continue;
    if (isRemoved(`/blog/${candidate.slug}`)) continue;
    let overlap = 0;
    for (const t of articleTokens(candidate)) {
      if (currentTokens.has(t)) overlap += weights.get(t) ?? 0;
    }
    const score = overlap + (candidate.category === current.category ? 1.5 : 0);
    if (score > 0) scored.push({ article: candidate, score });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.article.updatedAt.localeCompare(a.article.updatedAt) ||
      a.article.slug.localeCompare(b.article.slug),
  );

  return scored.slice(0, limit).map((s) => s.article);
}

/**
 * Category hub data for the blog index: every category with its live
 * (non-removed) article count and a short deterministic sample of its
 * most recently updated guides. No new URLs — anchors on /blog only.
 */
export function getCategoryHubs(
  pool: readonly ArticleMeta[],
  sampleSize = 6,
): { category: ArticleMeta['category']; count: number; sample: ArticleMeta[] }[] {
  const byCategory = new Map<ArticleMeta['category'], ArticleMeta[]>();
  for (const article of pool) {
    if (isRemoved(`/blog/${article.slug}`)) continue;
    const list = byCategory.get(article.category) ?? [];
    list.push(article);
    byCategory.set(article.category, list);
  }
  return [...byCategory.entries()]
    .map(([category, articles]) => ({
      category,
      count: articles.length,
      sample: [...articles]
        .sort(
          (a, b) =>
            b.updatedAt.localeCompare(a.updatedAt) || a.slug.localeCompare(b.slug),
        )
        .slice(0, sampleSize),
    }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}
