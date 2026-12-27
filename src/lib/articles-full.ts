import type { Article } from './articles';
import { ARTICLES, applyMetaOverrides } from './articles-seed';
import { howQrCodesWorkContent, howQrCodesWorkFaqs } from './articles/how-qr-codes-work';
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

const ALL_ARTICLES: Article[] = [...SEED_ARTICLES_WITH_LONG_FORM_BODIES, ...NEW_ARTICLES].map(
  applyMetaOverrides
);

export function getArticleBySlug(slug: string): Article | undefined {
  return ALL_ARTICLES.find((a) => a.slug === slug);
}

export function getAllArticles(): Article[] {
  return ALL_ARTICLES;
}
