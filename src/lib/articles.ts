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

export async function getArticleBySlugAsync(slug: string): Promise<Article | undefined> {
  const batchNo = ARTICLE_BATCH_BY_SLUG[slug];
  if (batchNo === undefined) return undefined;

  let batch: Article[] | undefined;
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
        batch = (await res.json()) as Article[];
      }
    }
  } catch {}

  if (!batch) {
    try {
      const { readFile } = await import('node:fs/promises');
      const { join } = await import('node:path');
      const raw = await readFile(
        join(process.cwd(), 'public', '_articles', `batch-${batchNo}.json`),
        'utf8'
      );
      batch = JSON.parse(raw) as Article[];
    } catch {
      return undefined;
    }
  }

  return batch.find((a) => a.slug === slug);
}
