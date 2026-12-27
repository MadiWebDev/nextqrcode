import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomePageContent } from '@/components/home/HomePage';
import { localizedRouteMetadata } from '@/i18n/metadata';
import { AdSlot } from '@/components/AdSlot';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home.meta' });

  return {
    title: t('title'),
    description: t('description'),
    ...localizedRouteMetadata(locale, 'home'),
  };
}

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <AdSlot id={`locale-${locale}-top`} format="horizontal-banner" />
      <HomePageContent />
      <AdSlot id={`locale-${locale}-bottom`} format="horizontal-banner" />
    </>
  );
}
