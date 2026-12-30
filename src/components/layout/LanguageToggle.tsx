'use client';

import { useLanguage } from '@/lib/i18n/LanguageContext';

export function LanguageToggle({
  className = '',
  compactOnMobile = false,
}: {
  className?: string;
  compactOnMobile?: boolean;
}) {
  const { locale, t, setLocale, toggleLocale } = useLanguage();
  const isEn = locale === 'en';

  return (
    <div className={`inline-flex shrink-0 items-center ${className}`.trim()}>
      {compactOnMobile ? (
        <button
          type="button"
          onClick={toggleLocale}
          aria-label={isEn ? t.a11y.switchToArabic : t.a11y.switchToEnglish}
          className="inline-flex h-8 cursor-pointer items-center justify-center px-1.5 text-xs font-medium tracking-wider text-[#F8F6F1] transition-colors duration-150 hover:text-[#E9DFD0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] sm:hidden motion-reduce:transition-none"
        >
          {t.nav.toggleLabel}
        </button>
      ) : null}

      <div
        role="group"
        aria-label={isEn ? t.a11y.switchToArabic : t.a11y.switchToEnglish}
        className={
          compactOnMobile
            ? 'hidden items-center gap-2 sm:inline-flex'
            : 'inline-flex items-center gap-2'
        }
      >
        <button
          type="button"
          onClick={() => setLocale('en')}
          aria-pressed={isEn}
          lang="en"
          className={`cursor-pointer py-1 text-xs tracking-wider transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none ${
            isEn
              ? 'font-medium text-[#F8F6F1]'
              : 'font-normal text-[#D8D0C5]/75 hover:text-[#F8F6F1]'
          }`}
        >
          {t.nav.langEn}
        </button>
        <span className="h-3.5 w-px bg-[#A58C70]/45" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setLocale('ar')}
          aria-pressed={!isEn}
          lang="ar"
          className={`cursor-pointer py-1 text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none ${
            !isEn
              ? 'font-medium text-[#F8F6F1]'
              : 'font-normal text-[#D8D0C5]/75 hover:text-[#F8F6F1]'
          }`}
        >
          {t.nav.langAr}
        </button>
      </div>
    </div>
  );
}
