'use client';

import { useLanguage } from '@/lib/i18n/LanguageContext';

export function BrandMark({ className = '' }: { className?: string }) {
  const { t } = useLanguage();

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 text-[#F8F6F1] sm:gap-2.5 ${className}`.trim()}
    >
      <svg
        width="26"
        height="32"
        viewBox="0 0 26 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-7 w-[22px] shrink-0 sm:h-8 sm:w-[26px]"
      >
        <path
          d="M2.5 29.5V13.5C2.5 7.42487 7.20101 2.5 13 2.5C18.799 2.5 23.5 7.42487 23.5 13.5V29.5H2.5Z"
          stroke="#A58C70"
          strokeWidth="1.25"
        />
        <path
          d="M5.5 27V13.5C5.5 9.08172 8.85786 5.5 13 5.5C17.1421 5.5 20.5 9.08172 20.5 13.5V27H5.5Z"
          stroke="#A58C70"
          strokeWidth="0.6"
          strokeOpacity="0.65"
        />
        <text
          x="13"
          y="20.5"
          textAnchor="middle"
          fill="#F8F6F1"
          fontSize="7.5"
          fontWeight="500"
          letterSpacing="0.8"
          style={{ fontFamily: 'var(--font-cormorant-garamond), Georgia, serif' }}
        >
          ME
        </text>
      </svg>
      <span className="font-display text-lg font-medium tracking-[0.04em] text-[#F8F6F1] whitespace-nowrap sm:text-[22px] sm:tracking-[0.06em]">
        {t.nav.brandName}
      </span>
    </span>
  );
}
