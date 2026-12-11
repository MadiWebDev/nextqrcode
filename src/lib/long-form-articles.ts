/**
 * long-form-articles.ts — lazy bodies for exceptional pillar guides.
 *
 * Seed-article metadata stays in articles-seed.ts so corpus order and the
 * generated metadata index do not change. The full body of a long-form
 * guide lives in its own module and is dynamically imported only when
 * that article page is rendered. This prevents a 10,000-word guide from
 * being added to the eagerly imported seed module used by metadata
 * consumers such as the homepage and blog index.
 */
import type { Article } from './articles';

export interface LongFormArticleBody {
  content: string;
  faqs: Article['faqs'];
}

type LongFormArticleLoader = () => Promise<LongFormArticleBody>;

const LONG_FORM_ARTICLE_LOADERS: Record<string, LongFormArticleLoader> = {
  'how-qr-codes-work': async () => {
    const body = await import('./articles/how-qr-codes-work');
    return {
      content: body.howQrCodesWorkContent,
      faqs: body.howQrCodesWorkFaqs,
    };
  },
};

export function hasLongFormArticleBody(slug: string): boolean {
  return Object.hasOwn(LONG_FORM_ARTICLE_LOADERS, slug);
}

export async function hydrateLongFormArticle(article: Article): Promise<Article> {
  const loader = Object.hasOwn(LONG_FORM_ARTICLE_LOADERS, article.slug)
    ? LONG_FORM_ARTICLE_LOADERS[article.slug]
    : undefined;
  if (!loader) return article;

  const body = await loader();
  return {
    ...article,
    content: body.content,
    faqs: body.faqs,
  };
}
