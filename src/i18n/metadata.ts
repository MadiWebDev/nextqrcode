/**
 * Locale metadata helpers.
 *
 * The default locale is unprefixed (next-intl `localePrefix: 'as-needed'`),
 * so English lives at `englishPath` (e.g. `/wifi-qr-code-generator`) while
 * other locales live at `/<locale><localizedPath>` (e.g. `/es/wifi`).
 *
 * Indexing policy (owner-approved 2026-12-11): the 13 non-English message
 * catalogs are currently effectively English, so their 65 routes
 * (home/wifi/url/vcard/text) are duplicates of the English pages. Until a
 * locale is genuinely translated it must stay out of the index:
 * `noindex, follow` with the canonical pointing at the English equivalent,
 * and no hreflang alternate may claim it. To re-enable a locale after real
 * translation, add it to `translatedLocales` below — its routes become
 * indexable/self-canonical and hreflang alternates resume automatically.
 */
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { locales, defaultLocale, type AppLocale } from './routing';

/** Locales with genuine translated content that may be indexed. */
export const translatedLocales: readonly AppLocale[] = [defaultLocale];

export function isTranslatedLocale(locale: string): locale is AppLocale {
  return (translatedLocales as readonly string[]).includes(locale);
}

/**
 * Build an hreflang `languages` map for a page cluster. Only genuinely
 * translated locales are claimed; untranslated duplicate routes are never
 * advertised as language alternates.
 *
 * @param englishPath   Path of the English (default-locale) version.
 * @param localizedPath Path suffix used under every non-default locale.
 */
export function localizedLanguages(
  englishPath: string,
  localizedPath: string
): Record<string, string> {
  const cleanEnglish = englishPath === '/' ? '/' : englishPath.replace(/\/$/, '');
  const cleanLoc =
    localizedPath === '/'
      ? ''
      : localizedPath.startsWith('/')
        ? localizedPath
        : `/${localizedPath}`;
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    if (!isTranslatedLocale(locale)) continue;
    languages[locale] = locale === defaultLocale ? cleanEnglish : `/${locale}${cleanLoc}`;
  }
  languages['x-default'] = cleanEnglish;
  return languages;
}

/** The five locale-prefixed route kinds covered by the duplicate-route fix. */
export type LocalizedRouteKind = 'home' | 'wifi' | 'url' | 'vcard' | 'text';

/** English canonical path for each locale route kind. */
const ENGLISH_CANONICAL_PATHS: Record<LocalizedRouteKind, string> = {
  home: '/',
  wifi: '/wifi-qr-code-generator',
  url: '/url-qr-code-generator',
  vcard: '/vcard-qr-code-generator',
  // No standalone English text landing page; the home studio is the entry point.
  text: '/',
};

/** Path suffix under `/<locale>` for each locale route kind. */
const LOCALIZED_PATHS: Record<LocalizedRouteKind, string> = {
  home: '',
  wifi: '/wifi',
  url: '/url',
  vcard: '/vcard',
  text: '/text',
};

/**
 * Robots + alternates metadata for one locale-prefixed route.
 *
 * Untranslated locales: `noindex, follow` and canonical to the English
 * equivalent. Translated locales: indexable with a self-referencing
 * canonical. Hreflang alternates only ever list translated locales.
 */
export function localizedRouteMetadata(
  locale: string,
  route: LocalizedRouteKind
): Pick<Metadata, 'robots' | 'alternates'> {
  const englishPath = ENGLISH_CANONICAL_PATHS[route];
  const localizedPath = LOCALIZED_PATHS[route];
  const languages = localizedLanguages(englishPath, localizedPath === '' ? '/' : localizedPath);

  if (isTranslatedLocale(locale)) {
    const canonical =
      locale === defaultLocale
        ? `${siteConfig.url}${englishPath}`
        : `${siteConfig.url}/${locale}${localizedPath}`;
    return { alternates: { canonical, languages } };
  }

  return {
    robots: { index: false, follow: true },
    alternates: { canonical: `${siteConfig.url}${englishPath}`, languages },
  };
}
