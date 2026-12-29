'use client';

import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function HeroSplit() {
  const { t } = useLanguage();

  return (
    <section className="border-b border-mz-taupe bg-mz-beige">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:min-h-[680px] lg:grid-cols-[44fr_56fr]">
        <div className="flex flex-col justify-center px-5 py-14 text-start sm:px-8 lg:px-14 lg:py-20 xl:px-20">
          <p className="text-xs font-medium tracking-[0.2em] text-mz-bronze uppercase">
            {t.home.heroEyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.1] text-mz-navy sm:text-5xl xl:text-[56px]">
            {t.home.heroHeading}
          </h1>
          <p className="mt-4 font-display text-xl font-normal text-mz-charcoal/90 sm:text-2xl">
            {t.home.heroSupporting}
          </p>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
            {t.home.heroDescription}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/collections" variant="primary" size="lg">
              {t.home.heroPrimaryCta}
            </ButtonLink>
            <ButtonLink href="/quote" variant="secondary" size="lg">
              {t.home.heroSecondaryCta}
            </ButtonLink>
          </div>
          <p className="mt-8 text-[11px] font-medium tracking-[0.16em] text-mz-charcoal/65 uppercase">
            {t.home.heroMicrocopy}
          </p>
        </div>

        <div className="relative min-h-[380px] w-full overflow-hidden border-t border-mz-taupe/70 bg-mz-ivory sm:min-h-[480px] lg:min-h-[680px] lg:border-s lg:border-t-0">
          <Image
            src="/images/hero/hero-mirror.jpg"
            alt={t.home.heroImageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 56vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
