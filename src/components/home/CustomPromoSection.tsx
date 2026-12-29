'use client';

import { Check } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function CustomPromoSection() {
  const { t } = useLanguage();
  const points = [t.home.promoPoint1, t.home.promoPoint2, t.home.promoPoint3];

  return (
    <section className="border-y border-mz-taupe bg-mz-beige/55">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="text-start lg:col-span-7">
          <p className="text-xs font-medium tracking-[0.18em] text-mz-bronze uppercase">
            {t.home.promoEyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-mz-navy sm:text-4xl lg:text-[42px]">
            {t.home.promoHeading}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
            {t.home.promoDescription}
          </p>
          <ul className="mt-6 flex flex-col gap-2.5 text-sm text-mz-charcoal/85">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <ButtonLink href="/quote" variant="primary" size="lg">
              {t.home.promoCta}
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="mx-auto flex max-w-sm flex-col items-center justify-center rounded-sm border border-mz-bronze/60 bg-mz-white p-10 text-center">
            <div className="flex h-48 w-36 items-center justify-center border border-mz-navy/25 bg-mz-ivory p-4">
              <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-mz-bronze/70 text-xs text-mz-charcoal/70">
                <span className="mz-ltr-inline font-medium text-mz-navy">W × H</span>
                <span className="mt-1 mz-ltr-inline text-[11px] text-mz-bronze">
                  cm · mm · in
                </span>
              </div>
            </div>
            <p className="mt-5 text-xs tracking-[0.14em] text-mz-charcoal/65 uppercase">
              {t.home.heroMicrocopy}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
