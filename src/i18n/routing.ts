import { defineRouting } from 'next-intl/routing';

export const locales = [
  'en',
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
] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = 'en';

export const rtlLocales: readonly AppLocale[] = ['ar', 'ur'];

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});
