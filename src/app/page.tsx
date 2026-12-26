import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { HomePageContent } from '@/components/home/HomePage';
import { localizedLanguages } from '@/i18n/metadata';
import { siteConfig } from '@/config/site';
import { AdSlot } from '@/components/AdSlot';
import { AdInContent } from '@/components/ads/AdInContent';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  // Phase 3 map (homepage row): exact title/meta/H1 alignment. `absolute`
  // because the root layout template would otherwise append "| QR Studio".
  title: { absolute: 'Free QR Code Generator – Create & Download | FreeQRCode' },
  description:
    'Create free QR codes online with logo, colours and print-ready downloads. Static codes never expire.',
  alternates: {
    canonical: siteConfig.url,
    languages: localizedLanguages('/', '/'),
  },
  openGraph: {
    title: 'Free QR Code Generator – Create & Download | FreeQRCode',
    description:
      'Create free QR codes online with logo, colours and print-ready downloads. Static codes never expire.',
    url: siteConfig.url,
    type: 'website',
  },
};

/**
 * Root `/` stays English (next-intl `localePrefix: 'as-needed'` keeps the
 * default locale unprefixed). Shared body lives in
 * `src/components/home/HomePage.tsx` so `/[locale]` renders the same content.
 */
export default async function HomePage() {
  setRequestLocale('en');
  return (
    <>
      <HomePageContent />
      {/* Google AdSense in-content slot — below the main tool area */}
      <AdInContent eligible={true} />
      {/* Bottom slot. ID is home-bottom-2 (not home-bottom) to stay unique
          against the pre-existing home-bottom slot inside HomePageContent. */}
      <AdSlot id="home-bottom-2" format="horizontal-banner" />
    </>
  );
}
