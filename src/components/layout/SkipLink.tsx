'use client';

import { useLanguage } from '@/lib/i18n/LanguageContext';

export function SkipLink() {
  const { t } = useLanguage();

  return (
    <a
      href="#main-content"
      className="sr-only fixed top-3 start-3 z-50 rounded-sm bg-mz-navy px-4 py-2 text-sm font-medium text-mz-white focus:not-sr-only"
    >
      {t.a11y.skipToContent}
    </a>
  );
}
