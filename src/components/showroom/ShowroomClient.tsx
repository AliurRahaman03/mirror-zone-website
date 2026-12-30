'use client';

import Image from 'next/image';
import { ExternalLink, MapPin, MessageCircle, Navigation, Phone, User } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BUSINESS_INFO } from '@/lib/constants/business';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function ShowroomClient({ hasShowroomImage }: { hasShowroomImage: boolean }) {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionHeading
        as="h1"
        eyebrow={t.showroom.eyebrow}
        title={t.showroom.heading}
        description={t.showroom.description}
      />

      {/* Top two-column Showroom Info + Interactive Google Map */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col rounded-sm border border-[#D8D0C5] bg-mz-white p-6 text-start sm:p-8 lg:col-span-6">
          <h2 className="border-b border-[#D8D0C5] pb-3 font-display text-2xl font-medium text-mz-navy">
            {t.showroom.infoTitle}
          </h2>
          <dl className="mt-6 flex flex-col gap-5 text-sm">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <div>
                <dt className="text-xs text-mz-charcoal/65">{t.showroom.contactPersonLabel}</dt>
                <dd className="mz-ltr-inline font-medium text-mz-navy">
                  {BUSINESS_INFO.contactPerson}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <div>
                <dt className="text-xs text-mz-charcoal/65">{t.showroom.shopNumberLabel}</dt>
                <dd className="mz-ltr-inline font-semibold text-mz-navy">
                  {BUSINESS_INFO.shopNumber}
                </dd>
                <dt className="mt-3 text-xs text-mz-charcoal/65">{t.showroom.addressLabel}</dt>
                <dd className="mz-ltr-inline text-mz-charcoal">
                  {BUSINESS_INFO.locationLine1}
                  <br />
                  {BUSINESS_INFO.locationLine2}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <div>
                <dt className="text-xs text-mz-charcoal/65">{t.showroom.phoneLabel}</dt>
                <dd>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="mz-ltr-inline font-medium text-mz-navy underline-offset-4 hover:underline"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </dd>
              </div>
            </div>
          </dl>

          <p className="mt-6 rounded-sm border border-mz-bronze/45 bg-mz-beige/40 p-4 text-xs leading-relaxed text-mz-charcoal/80">
            {t.showroom.visitNote}
          </p>

          <div className="mt-auto flex flex-wrap gap-3 pt-7">
            <ButtonLink href={BUSINESS_INFO.phoneHref} variant="primary" size="md">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{t.showroom.callCta}</span>
            </ButtonLink>
            <ButtonLink
              href={buildWhatsAppUrl({ note: 'I would like to visit Shop FAD06 in Dragon Mart 1.' })}
              external
              variant="whatsapp"
              size="md"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.showroom.whatsappCta}</span>
            </ButtonLink>
            <ButtonLink
              href={BUSINESS_INFO.directionsSearchUrl}
              external
              variant="secondary"
              size="md"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span>{t.showroom.getDirectionsCta}</span>
            </ButtonLink>
          </div>
        </div>

        {/* Interactive Google Map (matches Showroom Information card height on desktop) */}
        <div className="flex flex-col overflow-hidden rounded-sm border border-[#D8D0C5] bg-[#F8F6F1] lg:col-span-6 lg:h-full">
          <div className="relative h-[340px] w-full bg-[#F8F6F1] sm:h-[400px] lg:h-auto lg:min-h-[420px] lg:flex-1">
            <iframe
              src={BUSINESS_INFO.mapEmbedUrl}
              title={t.showroom.mapTitle}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0 bg-[#F8F6F1]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D0C5] bg-[#F8F6F1] px-5 py-3.5 text-start">
            <div className="flex items-center gap-2 text-xs text-mz-charcoal/85">
              <MapPin className="h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <span className="mz-ltr-inline font-medium text-mz-navy">
                {BUSINESS_INFO.locationLine1} · {BUSINESS_INFO.shopNumber}
              </span>
            </div>
            <a
              href={BUSINESS_INFO.directionsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-mz-navy bg-mz-navy px-4 py-2 text-xs font-medium tracking-wide text-mz-white whitespace-nowrap transition-colors duration-150 hover:border-[#243D59] hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mz-navy"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.showroom.openMapCta}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Showroom preview image repurposed cleanly below the fold (zero duplicate map) */}
      <div className="mt-12 grid grid-cols-1 items-center gap-8 border border-[#D8D0C5] bg-mz-ivory p-6 sm:p-8 lg:grid-cols-12">
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#D8D0C5] bg-mz-beige/60 lg:col-span-5">
          <Image
            src={
              hasShowroomImage
                ? '/images/showroom/showroom-interior.jpg'
                : '/images/hero/slide-3.webp'
            }
            alt={t.home.showroomImageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
        </div>
        <div className="text-start lg:col-span-7 lg:ps-4">
          <p className="text-[11px] font-medium tracking-[0.18em] text-mz-bronze uppercase">
            {t.showroom.shopNumberLabel} · <span className="mz-ltr-inline">{BUSINESS_INFO.shopNumber}</span>
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-mz-navy sm:text-3xl">
            {t.showroom.mapCardTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mz-charcoal/80">
            {t.showroom.mapCardNote}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/quote" variant="primary" size="md">
              {t.showroom.quoteCta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
