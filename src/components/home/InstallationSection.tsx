'use client';

import { Wrench } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function InstallationSection() {
  const { t } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-8 rounded-sm border border-mz-bronze/50 bg-mz-beige/40 p-8 text-start sm:p-12 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-mz-bronze uppercase">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.home.installEyebrow}</span>
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-mz-navy sm:text-4xl">
            {t.home.installHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
            {t.home.installDescription}
          </p>
        </div>
        <ButtonLink
          href="/quote?installation=Yes"
          variant="primary"
          size="lg"
          className="shrink-0"
        >
          {t.home.installCta}
        </ButtonLink>
      </div>
    </section>
  );
}
