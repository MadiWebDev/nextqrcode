'use client';

import { usePathname } from 'next/navigation';
import { JsonLd } from '@/lib/seo/jsonld';
import { siteConfig } from '@/config/site';

const SUB_SITE_PATH_PREFIXES = ['/socialcalendar-site', '/social-media-calendar'];
const SUB_SITE_HOSTS = new Set(['socialcalendar.freeqrcode.tools']);

export function WebSiteSchema() {
  const pathname = usePathname() ?? '';
  const pathIsSubSite = SUB_SITE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const hostIsSubSite =
    typeof window !== 'undefined' && SUB_SITE_HOSTS.has(window.location.hostname);
  if (pathIsSubSite || hostIsSubSite) return null;
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteConfig.name,
        url: siteConfig.url,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteConfig.url}/sitemap-page?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      }}
    />
  );
}
