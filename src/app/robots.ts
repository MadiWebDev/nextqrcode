import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/r/', '/dashboard/', '/card/'],
      },
      {
        userAgent: 'Mediapartners-Google',
        allow: '/',
      },
      // AI search crawlers and user-triggered fetchers: explicitly allowed so
      // the site can be cited in AI answers. Note: Cloudflare's managed
      // robots rules are prepended to this file in production and currently
      // disallow ChatGPT-User, Claude-User and Perplexity-User; those rules
      // must be relaxed in the Cloudflare dashboard for these allows to take
      // effect for the user-triggered fetchers.
      ...[
        'OAI-SearchBot',
        'Claude-SearchBot',
        'PerplexityBot',
        'ChatGPT-User',
        'Claude-User',
        'Perplexity-User',
      ].map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: ['/api/', '/r/', '/dashboard/', '/card/'],
      })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
