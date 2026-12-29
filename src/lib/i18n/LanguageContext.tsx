'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ar } from '@/lib/i18n/ar';
import { en } from '@/lib/i18n/en';
import {
  getLocaleDirection,
  LOCALE_COOKIE_NAME,
  normalizeLocale,
  type Locale,
  type LocaleDirection,
} from '@/lib/i18n/locale';
import type { TranslationDictionary } from '@/lib/i18n/types';

interface LanguageContextValue {
  locale: Locale;
  dir: LocaleDirection;
  t: TranslationDictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function persistLocale(next: Locale) {
  try {
    window.localStorage.setItem(LOCALE_COOKIE_NAME, next);
  } catch {
    // Ignore storage errors (private browsing / restricted storage)
  }
  document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
}

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_COOKIE_NAME);
      if (saved === 'en' || saved === 'ar') {
        if (saved !== initialLocale) {
          setLocaleState(saved);
          document.cookie = `${LOCALE_COOKIE_NAME}=${saved}; path=/; max-age=31536000; SameSite=Lax`;
        }
      }
    } catch {
      // Ignore storage access issues
    }
  }, [initialLocale]);

  useEffect(() => {
    const dir = getLocaleDirection(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    const normalized = normalizeLocale(next);
    setLocaleState(normalized);
    persistLocale(normalized);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((current) => {
      const next: Locale = current === 'en' ? 'ar' : 'en';
      persistLocale(next);
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dir: getLocaleDirection(locale),
      t: locale === 'ar' ? ar : en,
      setLocale,
      toggleLocale,
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider.');
  }
  return ctx;
}
