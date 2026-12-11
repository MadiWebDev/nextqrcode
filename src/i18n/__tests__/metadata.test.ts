import { describe, expect, it } from 'vitest';
import {
  isTranslatedLocale,
  localizedLanguages,
  localizedRouteMetadata,
  translatedLocales,
  type LocalizedRouteKind,
} from '../metadata';
import { locales, defaultLocale } from '../routing';

const UNTRANSLATED = locales.filter((l) => l !== defaultLocale);
const ROUTES: LocalizedRouteKind[] = ['home', 'wifi', 'url', 'vcard', 'text'];
const EXPECTED_CANONICAL: Record<LocalizedRouteKind, string> = {
  home: 'https://freeqrcode.tools/',
  wifi: 'https://freeqrcode.tools/wifi-qr-code-generator',
  url: 'https://freeqrcode.tools/url-qr-code-generator',
  vcard: 'https://freeqrcode.tools/vcard-qr-code-generator',
  text: 'https://freeqrcode.tools/',
};

describe('duplicate locale-route indexing policy', () => {
  it('covers exactly the approved 13 untranslated locales', () => {
    expect(UNTRANSLATED).toEqual([
      'es',
      'fr',
      'de',
      'pt',
      'ar',
      'ur',
      'hi',
      'id',
      'tr',
      'ru',
      'ja',
      'ko',
      'zh',
    ]);
    expect(translatedLocales).toEqual(['en']);
    for (const locale of UNTRANSLATED) {
      expect(isTranslatedLocale(locale)).toBe(false);
    }
    expect(isTranslatedLocale('en')).toBe(true);
  });

  it('noindexes all 65 duplicate routes and canonicalises to English', () => {
    let checked = 0;
    for (const locale of UNTRANSLATED) {
      for (const route of ROUTES) {
        const meta = localizedRouteMetadata(locale, route);
        expect(meta.robots).toEqual({ index: false, follow: true });
        expect(meta.alternates?.canonical).toBe(EXPECTED_CANONICAL[route]);
        // No hreflang alternate may claim an untranslated duplicate.
        expect(Object.keys(meta.alternates?.languages ?? {}).sort()).toEqual([
          'en',
          'x-default',
        ]);
        checked += 1;
      }
    }
    expect(checked).toBe(65);
  });

  it('covers representative failed routes (ar/es home, one of each tool)', () => {
    expect(localizedRouteMetadata('ar', 'home').alternates?.canonical).toBe(
      'https://freeqrcode.tools/'
    );
    expect(localizedRouteMetadata('es', 'home').robots).toEqual({
      index: false,
      follow: true,
    });
    expect(localizedRouteMetadata('de', 'wifi').alternates?.canonical).toBe(
      'https://freeqrcode.tools/wifi-qr-code-generator'
    );
    expect(localizedRouteMetadata('fr', 'url').alternates?.canonical).toBe(
      'https://freeqrcode.tools/url-qr-code-generator'
    );
    expect(localizedRouteMetadata('ja', 'vcard').alternates?.canonical).toBe(
      'https://freeqrcode.tools/vcard-qr-code-generator'
    );
    expect(localizedRouteMetadata('zh', 'text').alternates?.canonical).toBe(
      'https://freeqrcode.tools/'
    );
  });

  it('keeps English indexable and self-canonical', () => {
    for (const route of ROUTES) {
      const meta = localizedRouteMetadata('en', route);
      expect(meta.robots).toBeUndefined();
      expect(meta.alternates?.canonical).toBe(EXPECTED_CANONICAL[route]);
    }
  });

  it('hreflang helper never advertises untranslated locales', () => {
    expect(localizedLanguages('/', '/')).toEqual({ en: '/', 'x-default': '/' });
    expect(localizedLanguages('/wifi-qr-code-generator', '/wifi')).toEqual({
      en: '/wifi-qr-code-generator',
      'x-default': '/wifi-qr-code-generator',
    });
  });
});
