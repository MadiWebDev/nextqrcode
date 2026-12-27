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
