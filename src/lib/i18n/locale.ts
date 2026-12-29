export type Locale = 'en' | 'ar';
export type LocaleDirection = 'ltr' | 'rtl';

export const LOCALE_COOKIE_NAME = 'mz-locale';
export const DEFAULT_LOCALE: Locale = 'en';

export function normalizeLocale(value?: string | null): Locale {
  return value === 'ar' ? 'ar' : 'en';
}

export function getLocaleDirection(locale: Locale): LocaleDirection {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
