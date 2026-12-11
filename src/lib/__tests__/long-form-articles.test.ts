import { describe, expect, it } from 'vitest';
import type { Article } from '../articles';
import { hasLongFormArticleBody, hydrateLongFormArticle } from '../long-form-articles';

const baseArticle: Article = {
  slug: 'how-qr-codes-work',
  title: 'How QR Codes Work',
  primaryKeyword: 'how do qr codes work',
  description: 'Guide',
  author: 'QR Studio Editorial Team',
  publishedAt: '2026-03-15',
  updatedAt: '2026-12-11',
  readTime: '51 min read',
  category: 'Fundamentals',
  content: '',
  faqs: [],
};

describe('long-form article hydration', () => {
  it('loads the pilot guide body and FAQs only for its slug', async () => {
    expect(hasLongFormArticleBody('how-qr-codes-work')).toBe(true);

    const article = await hydrateLongFormArticle(baseArticle);

    expect(article.content).toContain('### 1. The short answer');
    expect(article.content).toContain('### 16. References');
    expect(article.faqs).toHaveLength(12);
    expect(article.title).toBe(baseArticle.title);
  });

  it('leaves ordinary articles unchanged', async () => {
    const ordinary = { ...baseArticle, slug: 'ordinary-article', content: 'Body' };

    expect(hasLongFormArticleBody(ordinary.slug)).toBe(false);
    await expect(hydrateLongFormArticle(ordinary)).resolves.toBe(ordinary);
  });
});
