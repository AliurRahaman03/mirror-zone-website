import { describe, expect, it } from 'vitest';
import { ar } from '@/lib/i18n/ar';
import { en } from '@/lib/i18n/en';
import { getLocaleDirection, normalizeLocale, LOCALE_COOKIE_NAME } from '@/lib/i18n/locale';

describe('i18n locale helpers', () => {
  it('normalizes valid locale values and defaults safely to en', () => {
    expect(LOCALE_COOKIE_NAME).toBe('mz-locale');
    expect(normalizeLocale('en')).toBe('en');
    expect(normalizeLocale('ar')).toBe('ar');
    expect(normalizeLocale('fr')).toBe('en');
    expect(normalizeLocale(undefined)).toBe('en');
    expect(normalizeLocale(null)).toBe('en');
  });

  it('maps locales to exact HTML direction', () => {
    expect(getLocaleDirection('en')).toBe('ltr');
    expect(getLocaleDirection('ar')).toBe('rtl');
  });
});

describe('EN and AR translation dictionary parity', () => {
  function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
    const keys: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      const fullKey = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        keys.push(...flattenKeys(v as Record<string, unknown>, fullKey));
      } else {
        keys.push(fullKey);
      }
    }
    return keys.sort();
  }

  it('has identical translation keys in English and Arabic with no empty strings', () => {
    const enKeys = flattenKeys(en as unknown as Record<string, unknown>);
    const arKeys = flattenKeys(ar as unknown as Record<string, unknown>);

    expect(arKeys).toEqual(enKeys);
    for (const key of arKeys) {
      const parts = key.split('.');
      let value: unknown = ar;
      for (const part of parts) {
        value = (value as Record<string, unknown>)[part];
      }
      expect(typeof value).toBe('string');
      expect((value as string).trim().length, `ar.${key} must not be empty`).toBeGreaterThan(0);
    }
  });
});
