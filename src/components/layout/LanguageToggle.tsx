'use client';

import { Globe } from 'lucide-react';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, t, toggleLocale } = useLanguage();
  const ariaLabel =
    locale === 'en' ? t.a11y.switchToArabic : t.a11y.switchToEnglish;

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1.5 rounded-sm border border-mz-taupe bg-transparent px-3 py-1.5 text-xs font-medium tracking-wider text-mz-navy transition-colors duration-150 hover:border-mz-bronze hover:bg-mz-beige/50 ${className}`.trim()}
    >
      <Globe className="h-3.5 w-3.5 shrink-0 text-mz-bronze" aria-hidden="true" />
      <span lang={locale === 'en' ? 'ar' : 'en'}>{t.nav.toggleLabel}</span>
    </button>
  );
}
