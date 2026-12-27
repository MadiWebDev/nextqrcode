import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { HomePageContent } from '@/components/home/HomePage';
import { localizedLanguages } from '@/i18n/metadata';
import { siteConfig } from '@/config/site';
import { AdSlot } from '@/components/AdSlot';
import { AdInContent } from '@/components/ads/AdInContent';

export const dynamic = 'force-static';

export const metadata: Metadata = {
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

export default async function HomePage() {
  setRequestLocale('en');
  return (
    <>
      <HomePageContent />
      <AdInContent eligible={true} />
      <AdSlot id="home-bottom-2" format="horizontal-banner" />
    </>
  );
}
