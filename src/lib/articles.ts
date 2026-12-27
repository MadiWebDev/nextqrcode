import { ARTICLE_META, ARTICLE_BATCH_BY_SLUG } from './articles-meta.generated';

export interface Article {
  slug: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  primaryKeyword: string;
  description: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  category: 'Fundamentals' | 'Printing & Sizing' | 'Security & Scanning' | 'Business & Regional';
  content: string;
  faqs: { question: string; answer: string }[];
  howTo?: {
    name: string;
    description: string;
    steps: { name: string; text: string }[];
  };
}

export type ArticleMeta = Omit<Article, 'content' | 'faqs' | 'howTo'>;

const META_BY_SLUG = new Map<string, ArticleMeta>(ARTICLE_META.map((m) => [m.slug, m]));

export function getAllArticleMeta(): ArticleMeta[] {
  return ARTICLE_META;
}

export function getArticleMetaBySlug(slug: string): ArticleMeta | undefined {
  return META_BY_SLUG.get(slug);
}

async function loadBatchFromAssets(batchNo: number): Promise<Article[] | undefined> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const { env } = await getCloudflareContext({ async: true });
    const assets = (env as { ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> } })
      ?.ASSETS;
    if (assets) {
      const res = await assets.fetch(
        new Request(`https://assets.local/_articles/batch-${batchNo}.json`)
      );
      if (res.ok) {
        return (await res.json()) as Article[];
      }
    }
  } catch {}
  return undefined;
}

async function loadBatchFromDisk(batchNo: number): Promise<Article[] | undefined> {
  try {
    const { readFile } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const raw = await readFile(
      join(process.cwd(), 'public', '_articles', `batch-${batchNo}.json`),
      'utf8'
    );
    return JSON.parse(raw) as Article[];
  } catch {
    return undefined;
  }
}

// During `next build` static generation there is no Cloudflare runtime,
// and getCloudflareContext({ async: true }) falls back to spawning a
// Wrangler platform proxy (Miniflare/workerd) in every build worker.
// That spawn is what pushed the first blog pages in each worker past
// Next's 60s static-generation timeout (16 retries, 2026-12-28 build).
// In the build phase read the batch JSON from disk first; the ASSETS
// path stays as fallback, and runtime order is unchanged.
function inProductionBuild(): boolean {
  if (process.env.NEXT_PHASE === 'phase-production-build') return true;
  const nextData = (globalThis as { __NEXT_DATA__?: { nextExport?: boolean } }).__NEXT_DATA__;
  return nextData?.nextExport === true;
}

// Parsed-batch cache: static generation renders ~10 articles per batch
// file, and without this every page re-reads and re-parses the whole
// batch. Capped so a long-lived Worker isolate cannot accumulate the
// full corpus in memory.
const BATCH_CACHE_MAX = 16;
const batchCache = new Map<number, Promise<Article[] | undefined>>();

function loadBatch(batchNo: number): Promise<Article[] | undefined> {
  const cached = batchCache.get(batchNo);
  if (cached) return cached;

  const loaders = inProductionBuild()
    ? [loadBatchFromDisk, loadBatchFromAssets]
    : [loadBatchFromAssets, loadBatchFromDisk];
  const promise = (async () => {
    for (const load of loaders) {
      const batch = await load(batchNo);
      if (batch) return batch;
    }
    return undefined;
  })();

  if (batchCache.size >= BATCH_CACHE_MAX) {
    const oldest = batchCache.keys().next().value;
    if (oldest !== undefined) batchCache.delete(oldest);
  }
  batchCache.set(batchNo, promise);
  // Never cache a failure: a transient miss must not 404 the batch for
  // the life of the process/isolate.
  void promise.then((batch) => {
    if (!batch && batchCache.get(batchNo) === promise) batchCache.delete(batchNo);
  });
  return promise;
}

export async function getArticleBySlugAsync(slug: string): Promise<Article | undefined> {
  const batchNo = ARTICLE_BATCH_BY_SLUG[slug];
  if (batchNo === undefined) return undefined;

  const batch = await loadBatch(batchNo);
  return batch?.find((a) => a.slug === slug);
}
