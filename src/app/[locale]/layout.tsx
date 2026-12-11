/**
 * Locale layout (Phase 8).
 *
 * Validates the `[locale]` param, pins the request locale for next-intl,
 * applies `lang` / `dir` (rtl for ar + ur). Untranslated locales are
 * `noindex, follow` duplicates of the English pages (see src/i18n/metadata.ts).
 *
 * Note: only the root layout may render `<html>`, so `lang`/`dir` are applied
 * to a `display: contents` wrapper — it affects inheritance without altering
 * layout. (If the root layout is ever i18n-aware, move `lang`/`dir` there.)
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing, rtlLocales } from '@/i18n/routing';
import { isTranslatedLocale } from '@/i18n/metadata';
import { siteConfig } from '@/config/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    metadataBase: new URL(siteConfig.url),
    // Untranslated locales are English duplicates: keep them out of the
    // index (owner-approved 2026-12-11). Each page sets its own canonical
    // to the English equivalent via localizedRouteMetadata(); this layout
    // robots value is the backstop for any locale child route.
    ...(isTranslatedLocale(locale) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const dir = (rtlLocales as readonly string[]).includes(locale) ? 'rtl' : 'ltr';

  return (
    <div lang={locale} dir={dir} className="contents">
      {children}
    </div>
  );
}
