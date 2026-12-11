/**
 * articles-full.ts — eager full-corpus accessors.
 *
 * WARNING: importing this module pulls all 170 content batches
 * (~10 MB) into the importer's bundle. It exists ONLY for offline
 * tooling (scripts/content-audit.ts, scripts/analyze-batches.ts) that
 * genuinely needs every article's full text. Never import it from a
 * page, route handler, layout or component — that is exactly the eager
 * import that blew the Cloudflare Worker startup CPU budget
 * (error 10021). Routes use articles.ts (metadata + per-batch lazy
 * loading) instead.
 */
import type { Article } from './articles';
import { ARTICLES, applyMetaOverrides } from './articles-seed';
import {
  howQrCodesWorkContent,
  howQrCodesWorkFaqs,
} from './articles/how-qr-codes-work';
import { NEW_ARTICLES } from './pages/index';

const SEED_ARTICLES_WITH_LONG_FORM_BODIES: Article[] = ARTICLES.map((article) =>
  article.slug === 'how-qr-codes-work'
    ? {
        ...article,
        content: howQrCodesWorkContent,
        faqs: howQrCodesWorkFaqs,
      }
    : article
);

const ALL_ARTICLES: Article[] = [
  ...SEED_ARTICLES_WITH_LONG_FORM_BODIES,
  ...NEW_ARTICLES,
].map(applyMetaOverrides);

export function getArticleBySlug(slug: string): Article | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getAllArticles(): Article[] {
  return ALL_ARTICLES;
}
