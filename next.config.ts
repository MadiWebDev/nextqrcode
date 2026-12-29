import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import { CONSOLIDATE_REDIRECTS } from './src/lib/seo/prune-policy.generated';

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(self), microphone=(), geolocation=()',
  },
  { key: 'X-Frame-Options', value: 'DENY' },
];

const CONTENT_CACHE = 'public, s-maxage=86400, stale-while-revalidate=604800';
const DISCOVERY_CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

const contentCacheRoutes = [
  '/blog/:path*',
  '/industries/:path*',
  '/glossary/:path*',
  '/scan-guide/:path*',
  '/qr-size-guide/:path*',
  '/templates/:path*',
  '/tools',
];

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: {
      heic2any: { browser: 'heic2any', default: './src/lib/empty-browser-module.ts' },
      'pdfjs-dist': { browser: 'pdfjs-dist', default: './src/lib/empty-browser-module.ts' },
      utif: { browser: 'utif', default: './src/lib/empty-browser-module.ts' },
      jsqr: { browser: 'jsqr', default: './src/lib/empty-browser-module.ts' },
      gifenc: { browser: 'gifenc', default: './src/lib/empty-browser-module.ts' },
    },
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      ...['/migrate-bridge', '/socialcalendar-site/migrate-bridge'].map((source) => ({
        source,
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Content-Security-Policy',
            value: 'frame-ancestors https://freeqrcode.tools',
          },
        ],
      })),
      ...contentCacheRoutes.map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: CONTENT_CACHE }],
      })),
      {
        source: '/sitemap.xml',
        headers: [{ key: 'Cache-Control', value: DISCOVERY_CACHE }],
      },
      {
        source: '/robots.txt',
        headers: [{ key: 'Cache-Control', value: DISCOVERY_CACHE }],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      // Tranche 1 consolidation (approved 2026-12-29): near-duplicate
      // pages 308 to their kept target. Deferred pairs are noindexed
      // instead; see prune-policy.generated.ts.
      ...CONSOLIDATE_REDIRECTS.map((r) => ({
        source: r.source,
        destination: r.destination,
        permanent: true,
      })),
    ];
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
