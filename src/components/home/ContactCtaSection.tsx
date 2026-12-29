'use client';

import { MessageCircle } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function ContactCtaSection() {
  const { t } = useLanguage();

  return (
    <section className="border-t border-mz-bronze/35 bg-mz-beige">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
        <p className="text-xs font-medium tracking-[0.2em] text-mz-bronze uppercase">
          {t.home.ctaEyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-medium text-mz-navy sm:text-5xl">
          {t.home.ctaHeading}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
          {t.home.ctaDescription}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/quote" variant="primary" size="lg">
            {t.home.ctaQuote}
          </ButtonLink>
          <ButtonLink
            href={buildWhatsAppUrl({})}
            external
            variant="whatsapp"
            size="lg"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.home.ctaWhatsapp}</span>
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
