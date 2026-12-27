import { NextRequest, NextResponse } from 'next/server';
import { isRemoved } from '@/lib/seo/indexing-policy';

/**
 * Body served with the Step 5 removal 410s: a small real page (not a
 * bare status) so a human who follows an old link lands somewhere
 * honest. Kept in the proxy because removed paths must answer 410
 * before routing, and several of them are generated routes whose page
 * files still exist in the tree.
 */
const GONE_BODY = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Page removed | QR Studio</title><meta name="robots" content="noindex"></head>
<body><main><h1>This page has been removed</h1><p>This page was withdrawn during a content-quality review and is no longer published. Current guides and tools are on the <a href="https://freeqrcode.tools/">QR Studio home page</a>.</p></main></body>
</html>`;

/**
 * Next.js 16 Proxy convention (formerly middleware.ts).
 *
 * Header injection + subdomain routing.
 *
 * CSP note — why there is deliberately NO nonce in this policy:
 * every page on this site is statically prerendered (SSG). Next.js can only
 * stamp a nonce onto its inline scripts during dynamic rendering (see the
 * framework's CSP guide: "To use a nonce, your page must be dynamically
 * rendered... Static pages are generated at build time, so no nonce can be
 * injected"). The prerendered HTML therefore ships inline scripts — most
 * importantly the React flight-data scripts (`self.__next_f.push(...)`) —
 * with NO nonce attribute, and under CSP3 a nonce in script-src makes the
 * browser IGNORE 'unsafe-inline', so those inline scripts are refused and
 * hydration never runs: the whole site renders but is completely inert
 * (this killed the invoice workspace's dropdowns, totals, save and PDF
 * buttons, and earlier blocked an inline <style> the same way). A nonce
 * that can never be applied protects nothing; the policy below keeps
 * 'unsafe-inline' effective for the framework's own inline bootstrap while
 * external script origins stay restricted to 'self' + the named ad and
 * analytics hosts.
 *
 * Exports `proxy` (Next.js 16 convention) and `middleware` (for backwards compatibility).
 */
/**
 * Invoice migration (subdomain → apex path): the workspace's public home
 * is now freeqrcode.tools/invoice-generator/app and every other invoice
 * page keeps its slug under /invoice-generator/* (rewritten below into
 * the internal /invoice-site tree — no file moves). The exact path
 * /invoice-generator stays the existing apex simple tool. The legacy
 * subdomain stays routed to this worker ONLY to answer 301s to the apex
 * prefix and to serve /migrate-bridge, the consent page that hands a
 * returning visitor's origin-scoped localStorage saves to the apex (see
 * src/app/invoice-site/_lib/migration-bridge.ts). Keep the subdomain
 * DNS/Worker route for at least 12 months.
 */
const INVOICE_SITE_HOST = 'invoicegenerator.freeqrcode.tools';
const INVOICE_PREFIX = '/invoice-generator';
const INVOICE_BRIDGE_PATH = '/migrate-bridge';
/** Allowlist, not wildcard, so future apex sub-routes are not swallowed. */
const INVOICE_SUBPATHS = new Set([
  'app', 'about', 'contact', 'privacy', 'terms', 'blog', 'v',
  'gst-invoice-generator', 'vat-invoice-generator',
  'sales-tax-invoice-generator', 'international-invoice-generator',
  'recurring-invoice-generator', 'invoice-template',
  'printable-invoice-template', 'invoice-for-freelancers',
  'invoice-for-small-business', 'invoice-for-contractors',
  'opengraph-image',
]);

/**
 * Image Resizer migration (subdomain → apex path): the toolkit's public
 * home is now freeqrcode.tools/image-resizer (rewritten below into the
 * internal /imageresizer-site tree — no file moves). The legacy subdomain
 * stays routed to this worker ONLY to answer 301s to the apex path and to
 * serve /preset-bridge, the consent page that hands a returning visitor's
 * origin-scoped localStorage presets/history to the apex (see
 * src/app/imageresizer-site/_lib/preset-bridge.ts). Keep the subdomain
 * DNS/Worker route for at least 12 months.
 */
const IMAGE_RESIZER_SITE_HOST = 'imageresizer.freeqrcode.tools';
const APEX_HOST = 'freeqrcode.tools';
const IMAGE_RESIZER_BASE_PATH = '/image-resizer';
const IMAGE_RESIZER_BRIDGE_PATH = '/preset-bridge';

/**
 * Social Media Calendar migration (subdomain → apex path): the app's
 * public home is now freeqrcode.tools/social-media-calendar (rewritten
 * below into the internal /socialcalendar-site tree — no file moves).
 * The legacy subdomain stays routed to this worker ONLY to answer 301s
 * to the apex path and to serve /migrate-bridge, the consent page that
 * hands a returning visitor's origin-scoped local data (IndexedDB +
 * localStorage) to the apex app inside an iframe (see
 * src/app/socialcalendar-site/_lib/migration.ts). Keep the subdomain
 * DNS/Worker route for at least 12 months.
 */
const SOCIALCALENDAR_SITE_HOST = 'socialcalendar.freeqrcode.tools';
const SOCIALCALENDAR_BASE_PATH = '/social-media-calendar';
const SOCIALCALENDAR_TREE_PREFIX = '/socialcalendar-site';
const SOCIALCALENDAR_BRIDGE_PATH = '/migrate-bridge';

/**
 * Resume Builder migration Phase A (subdomain → apex path): the public
 * home is now freeqrcode.tools/resume-builder (rewritten below into the
 * internal /resumebuilder-site tree — no file moves) and canonicals /
 * sitemap point there, BUT the legacy subdomain still serves its pages
 * during the bridge window so saved IndexedDB resumes can be handed to
 * the apex via /migrate-bridge (see
 * src/app/resumebuilder-site/_lib/migration-bridge.ts). Phase B is the
 * ONE flag flip below: after the bridge window, set it true and the
 * subdomain 301s 1:1 to the apex path, except /migrate-bridge and
 * static assets (resume-sw.js kill-switch, manifest, logo). Keep the
 * subdomain DNS/Worker route for at least 12 months either way.
 */
const RESUMEBUILDER_SITE_HOST = 'resumebuilder.freeqrcode.tools';
const RESUMEBUILDER_BASE_PATH = '/resume-builder';
const RESUMEBUILDER_TREE_PREFIX = '/resumebuilder-site';
const RESUMEBUILDER_BRIDGE_PATH = '/migrate-bridge';
const RESUME_SUBDOMAIN_REDIRECT_ENABLED = false;


/** The five production hosts; cross-host redirects apply only between them. */
const SITE_HOSTS = new Set([
  'freeqrcode.tools',
  INVOICE_SITE_HOST,
  IMAGE_RESIZER_SITE_HOST,
  SOCIALCALENDAR_SITE_HOST,
  RESUMEBUILDER_SITE_HOST,
]);

/**
 * Invoice-family apex tool pages that were duplicated on the subdomain
 * under their own paths (e.g. invoicegenerator.freeqrcode.tools/
 * quote-generator). On the legacy invoice host these 301 to their apex
 * selves instead of gaining the /invoice-generator prefix.
 */
const INVOICE_TOOL_PATHS = new Set([
  '/invoice-generator',
  '/quote-generator',
  '/receipt-generator',
]);

export function proxy(request: NextRequest) {
  const contentSecurityPolicy = [
    "default-src 'self'",
    // AdSense needs doubleclick + *.googlesyndication.com, not just pagead2.
    // Adsterra (bauval.org) is included so existing AdSlot banners are not
    // CSP-blocked; set NEXT_PUBLIC_ADSTERRA_ENABLED=false to pause Adsterra
    // during an AdSense review (see src/components/ads/AdSlot.tsx).
    // No 'nonce-…' here on purpose — see the CSP note at the top of this file.
    `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://googleads.g.doubleclick.net https://bauval.org https://www.googletagmanager.com https://analytics.ahrefs.com`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    "img-src 'self' data: blob: https: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net",
    // blob: media lets in-browser tools (e.g. the video & audio utility)
    // preview files the visitor opened locally; nothing remote is allowed.
    "media-src 'self' blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://pagead2.googlesyndication.com https://www.google-analytics.com",
    'frame-src https://googleads.g.doubleclick.net https://*.googlesyndication.com https://bauval.org https://socialcalendar.freeqrcode.tools',
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');

  const requestHeaders = new Headers(request.headers);

  // Subdomain routing: the invoice site host rewrites to /invoice-site/*,
  // except the invoice-family tool paths, which are served under their own
  // paths on the subdomain too.
  const host = (request.headers.get('host') ?? request.nextUrl.hostname)
    .split(':')[0]
    .toLowerCase();

  // Canonical host (Step 5): www permanently redirects to the apex with
  // a 308. Search engines were served a temporary 307 for www → apex
  // (seo-agent E-014), and no www redirect existed anywhere in this
  // repo before this change — if production still answers 307 after
  // this deploys, the redirect is produced by the hosting platform's
  // domain settings, which application code cannot override (E-053).
  if (host === 'www.freeqrcode.tools') {
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = 'freeqrcode.tools';
    url.port = '';
    return NextResponse.redirect(url, 308);
  }

  // Static-asset guard: files served from /public (logos, icons, images)
  // must NOT be rewritten into the site route trees. Without this, a request
  // for /invoice-logo.svg on the invoice host was rewritten to
  // /invoice-site/invoice-logo.svg and 404'd — the live invoice header logo
  // and favicon were broken by exactly this (a band-aid copy at
  // public/invoice-site/invoice-logo.svg also exists and keeps working).
  // Page routes on these hosts never carry a file extension, so exempting
  // extensioned paths changes nothing for pages. robots.txt, sitemap.xml
  // and favicon.ico never reach this function at all (see the matcher).
  const isStaticAsset = /\.[a-z0-9]+$/i.test(request.nextUrl.pathname);
  // Cross-host guard for internal site trees:
  // e.g. resumebuilder.freeqrcode.tools/invoice-site/… → 301 to the
  // invoice host with the tree prefix stripped. Runs before the rewrite
  // rules so a foreign prefix can never be rewritten into a local tree.
  if (!isStaticAsset && SITE_HOSTS.has(host)) {
    // Internal image tree on any production host (apex, legacy subdomain or
    // a sibling subdomain) → the public apex path, one 301 hop.
    const p0 = request.nextUrl.pathname;
    if (p0 === '/imageresizer-site' || p0.startsWith('/imageresizer-site/')) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = IMAGE_RESIZER_BASE_PATH + p0.slice('/imageresizer-site'.length);
      return NextResponse.redirect(url, 301);
    }
    // Internal invoice tree on any production host → the public apex
    // prefix, one 301 hop (home: /invoice-site → /invoice-generator/app).
    // The bridge's internal path is the one exception: it belongs on the
    // legacy host, where the popup consent flow reads localStorage.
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
          return rewriteResponse;
        }
        url.hostname = INVOICE_SITE_HOST;
        url.pathname = INVOICE_BRIDGE_PATH;
        return NextResponse.redirect(url, 301);
      }
      url.hostname = APEX_HOST;
      url.pathname = INVOICE_PREFIX + (rest === '' ? '/app' : rest);
      return NextResponse.redirect(url, 301);
    }
    // Internal social tree on any production host → the public apex
    // path, one 301 hop (home: /socialcalendar-site →
    // /social-media-calendar).
    if (p0 === SOCIALCALENDAR_TREE_PREFIX || p0.startsWith(SOCIALCALENDAR_TREE_PREFIX + '/')) {
      const url = request.nextUrl.clone();
      url.protocol = 'https:';
      url.hostname = APEX_HOST;
      url.port = '';
      url.pathname = SOCIALCALENDAR_BASE_PATH + p0.slice(SOCIALCALENDAR_TREE_PREFIX.length);
      return NextResponse.redirect(url, 301);
    }
    // Internal resume tree on any production host (apex, legacy
    // subdomain or a sibling subdomain) → the public apex path, one
    // 301 hop. The bridge's internal path is the one exception: it
    // belongs on the legacy host, where the popup consent flow reads
    // IndexedDB (mirrors the invoice bridge above).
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
  // Apex (and local/dev hosts, for e2e): /invoice-generator/<sub>
  // rewrites into the internal tree for allowlisted subpaths only.
  // Exact /invoice-generator is NOT matched: it stays the apex tool.
  // On a sibling subdomain the same path 301s to the apex.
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
        return rewriteResponse;
      }
    }
  }
  // Apex (and local/dev hosts, for e2e): /social-media-calendar/*
  // rewrites into the internal tree. On a sibling subdomain the same
  // path 301s to the apex so no host serves another site's pages.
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
      return rewriteResponse;
    }
  }  // Apex (and local/dev hosts, for e2e): /resume-builder/* rewrites
  // into the internal tree. On any subdomain — including the legacy
  // resume host itself, whose internal links are prefix-based after
  // Phase A — the same path 301s to the apex so no host serves
  // another site's pages and the prefix is never doubled.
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
      return rewriteResponse;
    }
  }
  // Apex (and local/dev hosts, for e2e): /image-resizer/* rewrites into the
  // internal tree. On a sibling subdomain the same path 301s to the apex
  // so no host serves another site's pages. This block MUST run before
  // the resume-host rewrite below, or /image-resizer on the resume host
  // is swallowed into the resume tree (flagged in the social rebase).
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
      return rewriteResponse;
    }
  }
  // Legacy resume subdomain. Phase A (flag off): still serves its
  // pages via rewrite — canonicals point at the apex path, so there is
  // no duplicate-content split, and the bridge window stays open.
  // Phase B (flag on): everything 301s 1:1 to the apex path (query
  // preserved; the /view share fragment is re-attached by browsers
  // when the Location has no fragment), EXCEPT /migrate-bridge, which
  // must stay on this origin to read its IndexedDB. Static assets
  // pass through in both phases so the resume-sw.js kill-switch
  // update, manifest and logo keep answering. Sibling apex paths
  // never reach here: the invoice/social/resume/image apex blocks
  // above already claimed them. The duplicated invoice tool paths
  // 301 to their apex selves instead of entering the resume tree.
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
    return rewriteResponse;
  }
  // Legacy image subdomain: everything 301s 1:1 to the apex path (query
  // preserved), EXCEPT the preset-bridge consent page, which must stay on
  // this origin to read its localStorage. Static assets pass through so
  // old logo/OG URLs keep answering.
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
      return rewriteResponse;
    }
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = APEX_HOST;
    url.port = '';
    // Tolerate an already-prefixed path instead of doubling the prefix.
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
  // Legacy social subdomain: everything 301s 1:1 to the apex path
  // (query preserved; the /view share fragment is re-attached by
  // browsers when the Location has no fragment), EXCEPT the
  // migrate-bridge consent page, which must stay on this origin to
  // read its IndexedDB/localStorage. Static assets pass through so
  // old logo/OG/SW/manifest URLs keep answering. Other sites' trees
  // and apex paths never reach here: the cross-host guard above and
  // the invoice/image apex blocks already 301'd them to their owners.
  // The duplicated apex tool paths 301 to their apex selves.
  if (host === SOCIALCALENDAR_SITE_HOST && !isStaticAsset) {
    const p = request.nextUrl.pathname;
    if (p === SOCIALCALENDAR_BRIDGE_PATH) {
      const url = request.nextUrl.clone();
      url.pathname = SOCIALCALENDAR_TREE_PREFIX + SOCIALCALENDAR_BRIDGE_PATH;
      const rewriteResponse = NextResponse.rewrite(url, {
        request: { headers: requestHeaders },
      });
      rewriteResponse.headers.set('Content-Security-Policy', contentSecurityPolicy);
      return rewriteResponse;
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
          ? p // already prefixed — never double the prefix
          : SOCIALCALENDAR_BASE_PATH + p;
    return NextResponse.redirect(url, 301);
  }

  // Legacy invoice subdomain: everything 301s 1:1 to the apex prefix
  // (query preserved; the /v share fragment is re-attached by browsers
  // when the Location has no fragment — verify live), EXCEPT the
  // migrate-bridge consent page, which must stay on this origin to read
  // its localStorage. Static assets pass through so old logo/OG URLs
  // keep answering. The duplicated apex tool paths 301 to themselves.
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
      return rewriteResponse;
    }
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.hostname = APEX_HOST;
    url.port = '';
    url.pathname = INVOICE_TOOL_PATHS.has(p)
      ? p
      : p.startsWith(INVOICE_PREFIX + '/')
        ? p // already prefixed — never double the prefix
        : INVOICE_PREFIX + (p === '/' ? '/app' : p);
    return NextResponse.redirect(url, 301);
  }

  // Step 5, removal activation — DO NOT MERGE before the fresh-export
  // re-verification of the 87 (see seo-agent/STATE.md): paths the
  // indexing policy classifies REMOVE answer a real 410 Gone. This
  // point is reached only by apex-site requests — the two subdomain
  // hosts returned rewrites above and www was redirected — and the
  // policy lookup is an exact-path Set check, so it stays cheap. The
  // invoice tool paths that fall through on the invoice host are not
  // in the REMOVE set, so the subdomain sites are unaffected.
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

  return response;
}

// Backwards compatibility for any runtime looking for `middleware` export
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
