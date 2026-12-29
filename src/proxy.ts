import { NextRequest, NextResponse } from 'next/server';
import { isPruned, isRemoved } from '@/lib/seo/indexing-policy';

const GONE_BODY = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Page removed | QR Studio</title><meta name="robots" content="noindex"></head>
<body><main><h1>This page has been removed</h1><p>This page was withdrawn during a content-quality review and is no longer published. Current guides and tools are on the <a href="https://freeqrcode.tools/">QR Studio home page</a>.</p></main></body>
</html>`;

// Tranche 1 index prune: pruned pages stay live but carry
// X-Robots-Tag: noindex, follow. Applied to every response that serves
// page content (rewrites and the final next()), never to assets/APIs.
function withPruneHeader(response: NextResponse, request: NextRequest): NextResponse {
  const pathname = request.nextUrl.pathname;
  const host = (request.headers.get('host') ?? request.nextUrl.hostname)
    .split(':')[0]
    .toLowerCase();
  // Sub-site hosts serve the same pages under their apex prefix; check
  // that canonical path too so noindex cannot be bypassed via subdomain.
  const prefixByHost: Record<string, string> = {
    'invoicegenerator.freeqrcode.tools': '/invoice-generator',
    'imageresizer.freeqrcode.tools': '/image-resizer',
    'socialcalendar.freeqrcode.tools': '/social-media-calendar',
    'resumebuilder.freeqrcode.tools': '/resume-builder',
  };
  const prefix = prefixByHost[host];
  const candidates = prefix ? [pathname, prefix + (pathname === '/' ? '' : pathname)] : [pathname];
  if (candidates.some((c) => isPruned(c)) && !response.headers.has('X-Robots-Tag')) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return response;
}

const INVOICE_SITE_HOST = 'invoicegenerator.freeqrcode.tools';
const INVOICE_PREFIX = '/invoice-generator';
const INVOICE_BRIDGE_PATH = '/migrate-bridge';
const INVOICE_SUBPATHS = new Set([
  'app',
  'about',
  'contact',
  'privacy',
  'terms',
  'blog',
  'v',
  'gst-invoice-generator',
  'vat-invoice-generator',
  'sales-tax-invoice-generator',
  'international-invoice-generator',
  'recurring-invoice-generator',
  'invoice-template',
  'printable-invoice-template',
  'invoice-for-freelancers',
  'invoice-for-small-business',
  'invoice-for-contractors',
  'opengraph-image',
]);

const IMAGE_RESIZER_SITE_HOST = 'imageresizer.freeqrcode.tools';
const APEX_HOST = 'freeqrcode.tools';
const IMAGE_RESIZER_BASE_PATH = '/image-resizer';
const IMAGE_RESIZER_BRIDGE_PATH = '/preset-bridge';

const SOCIALCALENDAR_SITE_HOST = 'socialcalendar.freeqrcode.tools';
const SOCIALCALENDAR_BASE_PATH = '/social-media-calendar';
const SOCIALCALENDAR_TREE_PREFIX = '/socialcalendar-site';
const SOCIALCALENDAR_BRIDGE_PATH = '/migrate-bridge';

const RESUMEBUILDER_SITE_HOST = 'resumebuilder.freeqrcode.tools';
const RESUMEBUILDER_BASE_PATH = '/resume-builder';
const RESUMEBUILDER_TREE_PREFIX = '/resumebuilder-site';
const RESUMEBUILDER_BRIDGE_PATH = '/migrate-bridge';
const RESUME_SUBDOMAIN_REDIRECT_ENABLED = false;

const SITE_HOSTS = new Set([
  'freeqrcode.tools',
  INVOICE_SITE_HOST,
  IMAGE_RESIZER_SITE_HOST,
  SOCIALCALENDAR_SITE_HOST,
  RESUMEBUILDER_SITE_HOST,
]);

const INVOICE_TOOL_PATHS = new Set([
  '/invoice-generator',
  '/quote-generator',
  '/receipt-generator',
]);

export function proxy(request: NextRequest) {
  const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://googleads.g.doubleclick.net https://bauval.org https://www.googletagmanager.com https://analytics.ahrefs.com`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    "img-src 'self' data: blob: https: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net",
    "media-src 'self' blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://pagead2.googlesyndication.com https://www.google-analytics.com",
    'frame-src https://googleads.g.doubleclick.net https://*.googlesyndication.com https://bauval.org https://socialcalendar.freeqrcode.tools',
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');

  const requestHeaders = new Headers(request.headers);

  const host = (request.headers.get('host') ?? request.nextUrl.hostname)
    .split(':')[0]
    .toLowerCase();

  if (host === 'www.freeqrcode.tools') {
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = 'freeqrcode.tools';
    url.port = '';
    return NextResponse.redirect(url, 308);
  }

  const isStaticAsset = /\.[a-z0-9]+$/i.test(request.nextUrl.pathname);
  if (!isStaticAsset && SITE_HOSTS.has(host)) {
    const p0 = request.nextUrl.pathname;
    if (p0 === '/imageresizer-site' || p0.startsWith('/imageresizer-site/')) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = IMAGE_RESIZER_BASE_PATH + p0.slice('/imageresizer-site'.length);
      return NextResponse.redirect(url, 301);
    }
    if (p0 === '/invoice-site' || p0.startsWith('/invoice-site/')) {
      const rest = p0.slice('/invoice-site'.length);
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.port = '';
      if (rest === INVOICE_BRIDGE_PATH) {
        if (host === INVOICE_SITE_HOST) {
          url.pathname = p0;
          const rewriteResponse = NextResponse.rewrite(url, {
            request: { headers: requestHeaders },
          });
          rewriteResponse.headers.set(
            'Content-Security-Policy',
            contentSecurityPolicy + "; frame-ancestors 'none'"
          );
          rewriteResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
          rewriteResponse.headers.set('Cache-Control', 'no-store');
          return withPruneHeader(rewriteResponse, request);
        }
        url.hostname = INVOICE_SITE_HOST;
        url.pathname = INVOICE_BRIDGE_PATH;
        return NextResponse.redirect(url, 301);
      }
      url.hostname = APEX_HOST;
      url.pathname = INVOICE_PREFIX + (rest === '' ? '/app' : rest);
      return NextResponse.redirect(url, 301);
    }
    if (p0 === SOCIALCALENDAR_TREE_PREFIX || p0.startsWith(SOCIALCALENDAR_TREE_PREFIX + '/')) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = SOCIALCALENDAR_BASE_PATH + p0.slice(SOCIALCALENDAR_TREE_PREFIX.length);
      return NextResponse.redirect(url, 301);
    }
    if (p0 === RESUMEBUILDER_TREE_PREFIX || p0.startsWith(RESUMEBUILDER_TREE_PREFIX + '/')) {
      const rest = p0.slice(RESUMEBUILDER_TREE_PREFIX.length);
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.port = '';
      if (rest === RESUMEBUILDER_BRIDGE_PATH && host !== RESUMEBUILDER_SITE_HOST) {
        url.hostname = RESUMEBUILDER_SITE_HOST;
        url.pathname = RESUMEBUILDER_BRIDGE_PATH;
        return NextResponse.redirect(url, 301);
      }
      url.hostname = APEX_HOST;
      url.pathname = RESUMEBUILDER_BASE_PATH + rest;
      return NextResponse.redirect(url, 301);
    }
  }
  {
    const p = request.nextUrl.pathname;
    if (!isStaticAsset && p.startsWith(INVOICE_PREFIX + '/')) {
      const rest = p.slice(INVOICE_PREFIX.length + 1);
      const head = rest.split('/')[0];
      if (INVOICE_SUBPATHS.has(head)) {
        if (SITE_HOSTS.has(host) && host !== APEX_HOST) {
          const url = request.nextUrl.clone();
          url.protocol = 'https:';
          url.hostname = APEX_HOST;
          url.port = '';
          return NextResponse.redirect(url, 301);
        }
        const url = request.nextUrl.clone();
        url.pathname = '/invoice-site' + (rest === 'app' ? '' : '/' + rest);
        const rewriteResponse = NextResponse.rewrite(url, {
          request: { headers: requestHeaders },
        });
        rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
        if (head === 'v') rewriteResponse.headers.set('X-Robots-Tag', 'noindex');
        return withPruneHeader(rewriteResponse, request);
      }
    }
  }
  {
    const p = request.nextUrl.pathname;
    if (
      !isStaticAsset &&
      (p === SOCIALCALENDAR_BASE_PATH || p.startsWith(SOCIALCALENDAR_BASE_PATH + '/'))
    ) {
      if (SITE_HOSTS.has(host) && host !== APEX_HOST) {
        const url = request.nextUrl.clone();
        url.protocol = 'https:';
        url.hostname = APEX_HOST;
        url.port = '';
        return NextResponse.redirect(url, 301);
      }
      const url = request.nextUrl.clone();
      const rest = p.slice(SOCIALCALENDAR_BASE_PATH.length);
      url.pathname = SOCIALCALENDAR_TREE_PREFIX + (rest === '/' ? '' : rest);
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      return withPruneHeader(rewriteResponse, request);
    }
  }
  {
    const p = request.nextUrl.pathname;
    if (
      !isStaticAsset &&
      (p === RESUMEBUILDER_BASE_PATH || p.startsWith(RESUMEBUILDER_BASE_PATH + '/'))
    ) {
      if (SITE_HOSTS.has(host) && host !== APEX_HOST) {
        const url = request.nextUrl.clone();
        url.protocol = 'https:';
        url.hostname = APEX_HOST;
        url.port = '';
        return NextResponse.redirect(url, 301);
      }
      const url = request.nextUrl.clone();
      const rest = p.slice(RESUMEBUILDER_BASE_PATH.length);
      url.pathname = RESUMEBUILDER_TREE_PREFIX + (rest === '/' ? '' : rest);
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      return withPruneHeader(rewriteResponse, request);
    }
  }
  {
    const p = request.nextUrl.pathname;
    if (
      !isStaticAsset &&
      (p === IMAGE_RESIZER_BASE_PATH || p.startsWith(IMAGE_RESIZER_BASE_PATH + '/'))
    ) {
      if (SITE_HOSTS.has(host) && host !== APEX_HOST) {
        const url = request.nextUrl.clone();
        url.protocol = 'https:';
        url.hostname = APEX_HOST;
        url.port = '';
        return NextResponse.redirect(url, 301);
      }
      const url = request.nextUrl.clone();
      url.pathname = '/imageresizer-site' + p.slice(IMAGE_RESIZER_BASE_PATH.length);
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      return withPruneHeader(rewriteResponse, request);
    }
  }
  if (host === RESUMEBUILDER_SITE_HOST && !isStaticAsset) {
    const p = request.nextUrl.pathname;
    if (INVOICE_TOOL_PATHS.has(p)) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = p;
      return NextResponse.redirect(url, 301);
    }
    if (RESUME_SUBDOMAIN_REDIRECT_ENABLED && p !== RESUMEBUILDER_BRIDGE_PATH) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = RESUMEBUILDER_BASE_PATH + (p === '/' ? '' : p);
      return NextResponse.redirect(url, 301);
    }
    const url = request.nextUrl.clone();
    url.pathname = RESUMEBUILDER_TREE_PREFIX + (p === '/' ? '' : p);
    const rewriteResponse = NextResponse.rewrite(url, {
      request: { headers: requestHeaders },
    });
    if (p === RESUMEBUILDER_BRIDGE_PATH) {
      rewriteResponse.headers.set(
        'Content-Security-Policy',
        contentSecurityPolicy + "; frame-ancestors 'none'"
      );
      rewriteResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
      rewriteResponse.headers.set('Cache-Control', 'no-store');
    } else {
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
    }
    return withPruneHeader(rewriteResponse, request);
  }
  if (host === IMAGE_RESIZER_SITE_HOST && !isStaticAsset) {
    const p = request.nextUrl.pathname;
    if (p === IMAGE_RESIZER_BRIDGE_PATH) {
      const url = request.nextUrl.clone();
      url.pathname = '/imageresizer-site' + IMAGE_RESIZER_BRIDGE_PATH;
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      rewriteResponse.headers.set('X-Robots-Tag', 'noindex');
      return withPruneHeader(rewriteResponse, request);
    }
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = APEX_HOST;
    url.port = '';
    const rest =
      p === IMAGE_RESIZER_BASE_PATH
        ? ''
        : p.startsWith(IMAGE_RESIZER_BASE_PATH + '/')
          ? p.slice(IMAGE_RESIZER_BASE_PATH.length)
          : p === '/'
            ? ''
            : p;
    url.pathname = IMAGE_RESIZER_BASE_PATH + rest;
    return NextResponse.redirect(url, 301);
  }
  if (host === SOCIALCALENDAR_SITE_HOST && !isStaticAsset) {
    const p = request.nextUrl.pathname;
    if (p === SOCIALCALENDAR_BRIDGE_PATH) {
      const url = request.nextUrl.clone();
      url.pathname = SOCIALCALENDAR_TREE_PREFIX + SOCIALCALENDAR_BRIDGE_PATH;
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      return withPruneHeader(rewriteResponse, request);
    }
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = APEX_HOST;
    url.port = '';
    url.pathname = INVOICE_TOOL_PATHS.has(p)
      ? p
      : p === '/'
        ? SOCIALCALENDAR_BASE_PATH
        : p === SOCIALCALENDAR_BASE_PATH || p.startsWith(SOCIALCALENDAR_BASE_PATH + '/')
          ? p
          : SOCIALCALENDAR_BASE_PATH + p;
    return NextResponse.redirect(url, 301);
  }

  if (host === INVOICE_SITE_HOST && !isStaticAsset) {
    const p = request.nextUrl.pathname;
    if (p === INVOICE_BRIDGE_PATH) {
      const url = request.nextUrl.clone();
      url.pathname = '/invoice-site' + INVOICE_BRIDGE_PATH;
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set(
        'Content-Security-Policy',
        contentSecurityPolicy + "; frame-ancestors 'none'"
      );
      rewriteResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
      rewriteResponse.headers.set('Cache-Control', 'no-store');
      return withPruneHeader(rewriteResponse, request);
    }
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = APEX_HOST;
    url.port = '';
    url.pathname = INVOICE_TOOL_PATHS.has(p)
      ? p
      : p.startsWith(INVOICE_PREFIX + '/')
        ? p
        : INVOICE_PREFIX + (p === '/' ? '/app' : p);
    return NextResponse.redirect(url, 301);
  }

  if (isRemoved(request.nextUrl.pathname)) {
    const gone = new NextResponse(GONE_BODY, {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
    gone.headers.set('Content-Security-Policy', contentSecurityPolicy);
    return gone;
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set('Content-Security-Policy', contentSecurityPolicy);

  return withPruneHeader(response, request);
}

export const middleware = proxy;

export const config = {
  matcher: [
    {
      source:
        '/((?!api|_next|ads\\.txt|robots\\.txt|sitemap\\.xml|favicon\\.ico|manifest\\.webmanifest).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
