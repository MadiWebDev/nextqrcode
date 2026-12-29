import type { ArticleMeta } from './articles';
import { isPruned, isRemoved } from './seo/indexing-policy';

const STOPWORDS = new Set([
  'qr',
  'code',
  'codes',
  'the',
  'and',
  'for',
  'with',
  'how',
  'what',
  'your',
  'you',
  'are',
  'from',
  'that',
  'this',
  'guide',
  'complete',
  'using',
  'use',
  'best',
  'vs',
  'a',
  'an',
  'in',
  'on',
  'of',
  'to',
]);

function tokens(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 2 && !STOPWORDS.has(t))
  );
}

function articleTokens(article: ArticleMeta): Set<string> {
  const out = tokens(article.slug);
  for (const t of tokens(article.primaryKeyword)) out.add(t);
  for (const t of tokens(article.title)) out.add(t);
  return out;
}

// Pool index built once per pool identity (getAllArticleMeta returns a
// stable array, so this is once per build worker / Worker isolate).
// IDF weighting stops generic-token articles becoming link hubs and
// spreads inlinks toward genuinely topical neighbours. Token sets and
// removed flags are precomputed here: previously every article page
// re-tokenized all ~1,591 candidates and rebuilt the weights map,
// which is O(n^2) tokenization across a full static build.
interface PoolIndex {
  weights: Map<string, number>;
  tokenSets: Set<string>[];
  removed: boolean[];
}

const indexCache = new WeakMap<readonly ArticleMeta[], PoolIndex>();

function poolIndex(pool: readonly ArticleMeta[]): PoolIndex {
  let index = indexCache.get(pool);
  if (index) return index;

  const tokenSets = pool.map((article) => articleTokens(article));
  const df = new Map<string, number>();
  for (const set of tokenSets) {
    for (const t of set) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const weights = new Map<string, number>();
  for (const [t, count] of df) weights.set(t, Math.log(pool.length / count));

  index = {
    weights,
    tokenSets,
    removed: pool.map(
      (article) => isRemoved(`/blog/${article.slug}`) || isPruned(`/blog/${article.slug}`)
    ),
  };
  indexCache.set(pool, index);
  return index;
}

export function getRelatedArticles(
  current: ArticleMeta,
  pool: readonly ArticleMeta[],
  limit = 6
): ArticleMeta[] {
  const { weights, tokenSets, removed } = poolIndex(pool);
  const currentTokens = articleTokens(current);
  const scored: { article: ArticleMeta; score: number }[] = [];

  for (let i = 0; i < pool.length; i++) {
    const candidate = pool[i];
    if (candidate.slug === current.slug) continue;
    if (removed[i]) continue;
    let overlap = 0;
    for (const t of tokenSets[i]) {
      if (currentTokens.has(t)) overlap += weights.get(t) ?? 0;
    }
    const score = overlap + (candidate.category === current.category ? 1.5 : 0);
    if (score > 0) scored.push({ article: candidate, score });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.article.updatedAt.localeCompare(a.article.updatedAt) ||
      a.article.slug.localeCompare(b.article.slug)
  );

  return scored.slice(0, limit).map((s) => s.article);
}

export function getCategoryHubs(
  pool: readonly ArticleMeta[],
  sampleSize = 6
): { category: ArticleMeta['category']; count: number; sample: ArticleMeta[] }[] {
  const { removed } = poolIndex(pool);
  const byCategory = new Map<ArticleMeta['category'], ArticleMeta[]>();
  for (let i = 0; i < pool.length; i++) {
    const article = pool[i];
    if (removed[i]) continue;
    const list = byCategory.get(article.category) ?? [];
    list.push(article);
    byCategory.set(article.category, list);
  }
  return [...byCategory.entries()]
    .map(([category, articles]) => ({
      category,
      count: articles.length,
      sample: [...articles]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.slug.localeCompare(b.slug))
        .slice(0, sampleSize),
    }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}
