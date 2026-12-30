'use client';

import { useLanguage } from '@/lib/i18n/LanguageContext';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, t, setLocale } = useLanguage();
  const isEn = locale === 'en';

  return (
    <div
      role="group"
      aria-label={isEn ? t.a11y.switchToArabic : t.a11y.switchToEnglish}
      className={`inline-flex items-center gap-1.5 sm:gap-2 ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={isEn}
        lang="en"
        className={`cursor-pointer text-xs tracking-wider transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B42] ${
          isEn
            ? 'font-medium text-[#172B42]'
            : 'font-normal text-[#292724]/60 hover:text-[#172B42]'
        }`}
      >
        {t.nav.langEn}
      </button>
      <span className="h-3.5 w-px bg-[#D8D0C5]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLocale('ar')}
        aria-pressed={!isEn}
        lang="ar"
        className={`cursor-pointer text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B42] ${
          !isEn
            ? 'font-medium text-[#172B42]'
            : 'font-normal text-[#292724]/60 hover:text-[#172B42]'
        }`}
      >
        {t.nav.langAr}
      </button>
    </div>
  );
}
