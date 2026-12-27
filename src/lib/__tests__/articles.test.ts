import { afterEach, describe, expect, it } from 'vitest';
import { getArticleBySlugAsync } from '../articles';

describe('getArticleBySlugAsync in production build phase', () => {
  const originalPhase = process.env.NEXT_PHASE;

  afterEach(() => {
    if (originalPhase === undefined) delete process.env.NEXT_PHASE;
    else process.env.NEXT_PHASE = originalPhase;
  });

  it('loads the article batch from disk without a Cloudflare context', async () => {
    // Regression: during `next build` static generation the loader used
    // to call getCloudflareContext({ async: true }) first, which spawns
    // a Wrangler platform proxy in every build worker and pushed the
    // first blog pages past the 60s static-generation timeout.
    process.env.NEXT_PHASE = 'phase-production-build';
    const article = await getArticleBySlugAsync('qr-payments-in-philippines');
    expect(article?.slug).toBe('qr-payments-in-philippines');
    expect(article?.content.length).toBeGreaterThan(0);
  });

  it('returns undefined for an unknown slug', async () => {
    process.env.NEXT_PHASE = 'phase-production-build';
    await expect(getArticleBySlugAsync('no-such-article-slug')).resolves.toBeUndefined();
  });
});
