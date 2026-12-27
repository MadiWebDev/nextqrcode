import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { JsonLd } from '@/lib/seo/jsonld';
import { SocialFooter } from './_components/SocialFooter';
import { SocialHeader } from './_components/SocialHeader';
import PwaSetup from './_components/PwaSetup';

const TITLE = 'Social Media Calendar — Free, Private Content Planner';
const DESCRIPTION =
  'Plan your social media content with a free, privacy-first calendar. Multi-platform planning, campaigns, approvals, analytics and exports — all stored locally in your browser. No sign-up.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: 'https://freeqrcode.tools/social-media-calendar' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://freeqrcode.tools/social-media-calendar',
    type: 'website',
    siteName: 'Social Media Calendar',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
  manifest: '/socialcalendar-manifest.webmanifest',
  icons: {
    icon: [{ url: '/socialcalendar-logo.svg', type: 'image/svg+xml' }],
    shortcut: '/socialcalendar-logo.svg',
  },
};

/**
 * The Social Calendar site's own chrome. The main site's AppHeader /
 * AppFooter are hidden on these pages by the :has() rule in
 * src/app/globals.css (external stylesheet on purpose — see the CSP
 * lesson documented there).
 */
export default function SocialCalendarLayout({ children }: { children: ReactNode }) {
  return (
    <div className="socialcalendar-site-root flex min-h-screen flex-col">
      {/* This site's own WebSite entity, on every socialcalendar-site
          page. The shared apex WebSite is suppressed on this tree by
          <WebSiteSchema /> in the root layout, so this is the only
          WebSite entity these pages carry. Name/URL match the
          homepage's previous inline entity exactly. */}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Social Media Calendar',
          url: 'https://freeqrcode.tools/social-media-calendar',
        }}
      />
      <SocialHeader />
      <div className="flex-1">{children}</div>
      <SocialFooter />
      <PwaSetup />
    </div>
  );
}
