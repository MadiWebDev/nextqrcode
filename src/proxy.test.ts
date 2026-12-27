import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from './proxy';

/**
 * Host-routing tests for src/proxy.ts — every subdomain site, the
 * static-asset guard, and the cross-host redirects for internal site
 * trees (Resume Builder spec §4; the resume host joined in Phase 1).
 */

function req(host: string, path: string): NextRequest {
  return new NextRequest(`https://${host}${path}`, {
    headers: { host },
  });
}

function rewriteTarget(res: Response): string | null {
  return res.headers.get('x-middleware-rewrite');
}

describe('resumebuilder host routing', () => {
  it('rewrites the resume host root into the resumebuilder-site tree', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/'));
    expect(rewriteTarget(res)).toContain('/resumebuilder-site');
  });

  it('rewrites resume host subpaths into the tree', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/app'));
    expect(rewriteTarget(res)).toContain('/resumebuilder-site/app');
  });

  it('does not rewrite static assets on the resume host', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/resumebuilder-logo.svg'));
    expect(rewriteTarget(res)).toBeNull();
    expect(res.status).toBe(200);
  });

  it('301s paths already in the tree to the apex public path (Phase A)', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/resumebuilder-site/app'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/resume-builder/app');
  });
});

describe('cross-host redirects for internal site trees', () => {
  it('redirects another site tree requested on the resume host (301, prefix stripped)', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/invoice-site/dashboard'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/dashboard');
  });

  it('redirects the resume tree requested on the main host to the apex path', () => {
    const res = proxy(req('freeqrcode.tools', '/resumebuilder-site/app'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/resume-builder/app');
  });

  it('redirects the resume tree requested on the socialcalendar host to the apex path', () => {
    const res = proxy(req('socialcalendar.freeqrcode.tools', '/resumebuilder-site'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/resume-builder');
  });

  it('redirects the socialcalendar tree requested on the resume host to the apex path', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/socialcalendar-site/guides'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/social-media-calendar/guides');
  });

  it('redirects the invoice tree on its legacy host to the apex app', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/invoice-site'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/app');
  });

  it('does not redirect on unknown/dev hosts (localhost e2e keeps working)', () => {
    const res = proxy(req('localhost', '/invoice-site/x'));
    expect(res.status).not.toBe(301);
    expect(res.headers.get('location')).toBeNull();
  });
});

describe('existing hosts keep their routing', () => {
  it('socialcalendar host 301s to the apex path, query preserved', () => {
    const res = proxy(req('socialcalendar.freeqrcode.tools', '/guides?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/social-media-calendar/guides?x=1');
  });


  it('invoice host 301s into the apex prefix', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/dashboard'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/dashboard');
  });

  it('invoice tool paths on the invoice host 301 to their apex selves', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/invoice-generator'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator');
  });

  it('www still 308-redirects to the apex', () => {
    const res = proxy(req('www.freeqrcode.tools', '/tools'));
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/tools');
  });

  it('main host pages pass through untouched', () => {
    const res = proxy(req('freeqrcode.tools', '/tools'));
    expect(rewriteTarget(res)).toBeNull();
    expect(res.status).toBe(200);
  });
});

describe('imageresizer subdomain → apex /image-resizer migration', () => {
  it('301s the legacy subdomain home to the apex path', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/image-resizer');
  });

  it('301s legacy tool paths 1:1, preserving the query string', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/resize-image?preset=a'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/image-resizer/resize-image?preset=a'
    );
  });

  it('does not double-prefix an already-prefixed legacy path', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/image-resizer/resize-image'));
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/image-resizer/resize-image'
    );
  });

  it('serves only the preset-bridge on the legacy origin (noindex)', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/preset-bridge?state=x'));
    expect(res.status).toBe(200);
    expect(rewriteTarget(res)).toContain('/imageresizer-site/preset-bridge');
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('still serves static assets on the legacy host', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/imageresizer-logo.svg'));
    expect(res.status).toBe(200);
    expect(rewriteTarget(res)).toBeNull();
  });

  it('rewrites the apex /image-resizer home into the internal tree', () => {
    const res = proxy(req('freeqrcode.tools', '/image-resizer'));
    expect(rewriteTarget(res)).toContain('/imageresizer-site');
    expect(res.status).toBe(200);
  });

  it('rewrites apex tool paths into the internal tree', () => {
    const res = proxy(req('freeqrcode.tools', '/image-resizer/passport-photo-maker'));
    expect(rewriteTarget(res)).toContain('/imageresizer-site/passport-photo-maker');
  });

  it('does not rewrite lookalike apex paths', () => {
    const res = proxy(req('freeqrcode.tools', '/image-resizer-tools'));
    expect(rewriteTarget(res)).toBeNull();
  });

  it('301s the internal tree on the apex to the public path', () => {
    const res = proxy(req('freeqrcode.tools', '/imageresizer-site/resize-image'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/image-resizer/resize-image'
    );
  });

  it('301s the internal tree on the legacy host straight to the apex path', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/imageresizer-site'));
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/image-resizer');
  });

  it('301s /image-resizer on a sibling subdomain to the apex', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/image-resizer/resize-image'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/image-resizer/resize-image'
    );
  });
});

describe('invoice subdomain → apex /invoice-generator/* migration', () => {
  it('301s the legacy home to the apex app', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/app');
  });

  it('301s legacy pages 1:1, preserving the query string', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/blog/how-to-write-an-invoice?x=1'));
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/invoice-generator/blog/how-to-write-an-invoice?x=1'
    );
  });

  it('301s the share viewer (fragment re-attached by the browser)', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/v'));
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/v');
  });

  it('301s duplicated tool paths to their apex selves, no prefix', () => {
    for (const p of ['/invoice-generator', '/quote-generator', '/receipt-generator']) {
      const res = proxy(req('invoicegenerator.freeqrcode.tools', p));
      expect(res.headers.get('location')).toBe(`https://freeqrcode.tools${p}`);
    }
  });

  it('does not double-prefix an already-prefixed legacy path', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/invoice-generator/app'));
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/app');
  });

  it('serves only the migrate-bridge on the legacy origin (noindex, no-store)', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/migrate-bridge#nonce=abc'));
    expect(res.status).toBe(200);
    expect(rewriteTarget(res)).toContain('/invoice-site/migrate-bridge');
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('still serves static assets on the legacy host', () => {
    const res = proxy(req('invoicegenerator.freeqrcode.tools', '/invoice-logo.svg'));
    expect(res.status).toBe(200);
    expect(rewriteTarget(res)).toBeNull();
  });

  it('leaves exact /invoice-generator on the apex untouched (the tool)', () => {
    const res = proxy(req('freeqrcode.tools', '/invoice-generator'));
    expect(rewriteTarget(res)).toBeNull();
    expect(res.status).toBe(200);
  });

  it('rewrites the apex app and subpages into the internal tree', () => {
    expect(rewriteTarget(proxy(req('freeqrcode.tools', '/invoice-generator/app')))).toContain(
      '/invoice-site'
    );
    expect(
      rewriteTarget(proxy(req('freeqrcode.tools', '/invoice-generator/blog/how-to-write-an-invoice')))
    ).toContain('/invoice-site/blog/how-to-write-an-invoice');
  });

  it('does not swallow unknown subpaths under the prefix', () => {
    const res = proxy(req('freeqrcode.tools', '/invoice-generator/not-a-page'));
    expect(rewriteTarget(res)).toBeNull();
  });

  it('noindexes the share viewer on the apex', () => {
    const res = proxy(req('freeqrcode.tools', '/invoice-generator/v'));
    expect(res.headers.get('x-robots-tag')).toBe('noindex');
  });

  it('301s the internal tree on the apex to the public prefix', () => {
    const res = proxy(req('freeqrcode.tools', '/invoice-site/gst-invoice-generator'));
    expect(res.headers.get('location')).toBe(
      'https://freeqrcode.tools/invoice-generator/gst-invoice-generator'
    );
  });

  it('301s the prefix on a sibling subdomain to the apex', () => {
    const res = proxy(req('socialcalendar.freeqrcode.tools', '/invoice-generator/app'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/invoice-generator/app');
  });
});

describe('social media calendar subdomain → apex /social-media-calendar migration', () => {
  it('rewrites the apex public path into the internal tree', () => {
    const res = proxy(req('freeqrcode.tools', '/social-media-calendar'));
    expect(rewriteTarget(res)).toContain('/socialcalendar-site');
    const app = proxy(req('freeqrcode.tools', '/social-media-calendar/app'));
    expect(rewriteTarget(app)).toContain('/socialcalendar-site/app');
    const guide = proxy(req('freeqrcode.tools', '/social-media-calendar/guides/content-pillars-strategy'));
    expect(rewriteTarget(guide)).toContain('/socialcalendar-site/guides/content-pillars-strategy');
  });

  it('301s the legacy root and share viewer to the apex path', () => {
    expect(proxy(req('socialcalendar.freeqrcode.tools', '/')).headers.get('location')).toBe(
      'https://freeqrcode.tools/social-media-calendar'
    );
    expect(proxy(req('socialcalendar.freeqrcode.tools', '/view')).headers.get('location')).toBe(
      'https://freeqrcode.tools/social-media-calendar/view'
    );
  });

  it('does not double-prefix a public path requested on the legacy host', () => {
    const res = proxy(req('socialcalendar.freeqrcode.tools', '/social-media-calendar/app'));
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/social-media-calendar/app');
  });

  it('keeps /migrate-bridge serving on the legacy host (data handover)', () => {
    const res = proxy(req('socialcalendar.freeqrcode.tools', '/migrate-bridge'));
    expect(res.status).not.toBe(301);
    expect(rewriteTarget(res)).toContain('/socialcalendar-site/migrate-bridge');
  });

  it('301s the internal tree on the apex and legacy hosts to the public path', () => {
    expect(proxy(req('freeqrcode.tools', '/socialcalendar-site/app')).headers.get('location')).toBe(
      'https://freeqrcode.tools/social-media-calendar/app'
    );
    expect(
      proxy(req('socialcalendar.freeqrcode.tools', '/socialcalendar-site')).headers.get('location')
    ).toBe('https://freeqrcode.tools/social-media-calendar');
  });

  it('301s the public path on another subdomain host to the apex', () => {
    const res = proxy(req('imageresizer.freeqrcode.tools', '/social-media-calendar/guides'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/social-media-calendar/guides');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/social-media-calendar/guides')).headers.get('location')
    ).toBe('https://freeqrcode.tools/social-media-calendar/guides');
    expect(
      proxy(req('invoicegenerator.freeqrcode.tools', '/social-media-calendar/guides')).headers.get('location')
    ).toBe('https://freeqrcode.tools/social-media-calendar/guides');
  });

  it('leaves legacy static assets (SW, manifest, icons) serving', () => {
    for (const path of ['/social-sw.js', '/socialcalendar-manifest.webmanifest', '/socialcalendar-logo.svg']) {
      const res = proxy(req('socialcalendar.freeqrcode.tools', path));
      expect(res.status).not.toBe(301);
    }
  });

  it('does not hijack lookalike apex paths', () => {
    const res = proxy(req('freeqrcode.tools', '/social-media-calendar-guide'));
    expect(rewriteTarget(res)).toBeNull();
  });

  it('does not swallow sibling apex paths or trees on the legacy host', () => {
    expect(
      proxy(req('socialcalendar.freeqrcode.tools', '/invoice-generator/app')).headers.get('location')
    ).toBe('https://freeqrcode.tools/invoice-generator/app');
    expect(
      proxy(req('socialcalendar.freeqrcode.tools', '/invoice-generator')).headers.get('location')
    ).toBe('https://freeqrcode.tools/invoice-generator');
    expect(
      proxy(req('socialcalendar.freeqrcode.tools', '/image-resizer')).headers.get('location')
    ).toBe('https://freeqrcode.tools/image-resizer');
    expect(
      proxy(req('socialcalendar.freeqrcode.tools', '/resumebuilder-site')).headers.get('location')
    ).toBe('https://freeqrcode.tools/resume-builder');
  });
});

describe('resumebuilder subdomain → apex /resume-builder migration Phase A (301 flag off)', () => {
  it('rewrites the apex /resume-builder home and subpaths into the internal tree', () => {
    expect(rewriteTarget(proxy(req('freeqrcode.tools', '/resume-builder')))).toContain(
      '/resumebuilder-site'
    );
    expect(rewriteTarget(proxy(req('freeqrcode.tools', '/resume-builder/templates')))).toContain(
      '/resumebuilder-site/templates'
    );
    expect(rewriteTarget(proxy(req('freeqrcode.tools', '/resume-builder/app')))).toContain(
      '/resumebuilder-site/app'
    );
  });

  it('does not hijack lookalike apex paths', () => {
    expect(rewriteTarget(proxy(req('freeqrcode.tools', '/resume-builderx')))).toBeNull();
  });

  it('subdomain still serves during Phase A (canonicals point at the apex)', () => {
    expect(rewriteTarget(proxy(req('resumebuilder.freeqrcode.tools', '/')))).toContain(
      '/resumebuilder-site'
    );
    expect(rewriteTarget(proxy(req('resumebuilder.freeqrcode.tools', '/templates')))).toContain(
      '/resumebuilder-site/templates'
    );
  });

  it('301s public-prefix paths on the subdomain straight to the apex, query kept', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/resume-builder/view?x=1'));
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe('https://freeqrcode.tools/resume-builder/view?x=1');
  });

  it('301s the public path on sibling subdomains to the apex', () => {
    for (const host of [
      'invoicegenerator.freeqrcode.tools',
      'imageresizer.freeqrcode.tools',
      'socialcalendar.freeqrcode.tools',
    ]) {
      expect(proxy(req(host, '/resume-builder/app')).headers.get('location')).toBe(
        'https://freeqrcode.tools/resume-builder/app'
      );
    }
  });

  it('keeps /migrate-bridge serving on the legacy host with noindex headers', () => {
    const res = proxy(req('resumebuilder.freeqrcode.tools', '/migrate-bridge'));
    expect(res.status).not.toBe(301);
    expect(rewriteTarget(res)).toContain('/resumebuilder-site/migrate-bridge');
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
  });

  it('leaves legacy static assets (SW kill-switch, manifest, logo) serving', () => {
    for (const path of ['/resume-sw.js', '/resumebuilder-manifest.webmanifest', '/resumebuilder-logo.svg']) {
      const res = proxy(req('resumebuilder.freeqrcode.tools', path));
      expect(rewriteTarget(res)).toBeNull();
      expect(res.status).toBe(200);
    }
  });

  it('does not swallow sibling apex paths on the resume host (ordering fix)', () => {
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/image-resizer')).headers.get('location')
    ).toBe('https://freeqrcode.tools/image-resizer');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/image-resizer/resize-image')).headers.get('location')
    ).toBe('https://freeqrcode.tools/image-resizer/resize-image');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/social-media-calendar/guides')).headers.get('location')
    ).toBe('https://freeqrcode.tools/social-media-calendar/guides');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/invoice-generator/app')).headers.get('location')
    ).toBe('https://freeqrcode.tools/invoice-generator/app');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/invoice-generator')).headers.get('location')
    ).toBe('https://freeqrcode.tools/invoice-generator');
    expect(
      proxy(req('resumebuilder.freeqrcode.tools', '/quote-generator')).headers.get('location')
    ).toBe('https://freeqrcode.tools/quote-generator');
  });
  // Phase B (flip RESUME_SUBDOMAIN_REDIRECT_ENABLED, then add):
  //  resumebuilder…/          → 301 https://freeqrcode.tools/resume-builder
  //  resumebuilder…/templates → 301 …/resume-builder/templates
  //  resumebuilder…/view      → 301 …/resume-builder/view (fragment kept by browser)
  //  /migrate-bridge + /resume-sw.js stay 200 (exemptions above already cover).
});
