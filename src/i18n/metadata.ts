import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { locales, defaultLocale, type AppLocale } from './routing';

export const translatedLocales: readonly AppLocale[] = [defaultLocale];

export function isTranslatedLocale(locale: string): locale is AppLocale {
  return (translatedLocales as readonly string[]).includes(locale);
}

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

export type LocalizedRouteKind = 'home' | 'wifi' | 'url' | 'vcard' | 'text';

const ENGLISH_CANONICAL_PATHS: Record<LocalizedRouteKind, string> = {
  home: '/',
  wifi: '/wifi-qr-code-generator',
  url: '/url-qr-code-generator',
  vcard: '/vcard-qr-code-generator',
  text: '/',
};

const LOCALIZED_PATHS: Record<LocalizedRouteKind, string> = {
  home: '',
  wifi: '/wifi',
  url: '/url',
  vcard: '/vcard',
  text: '/text',
};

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
