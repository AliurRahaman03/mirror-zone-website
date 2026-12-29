'use client';

import Image from 'next/image';
import { ExternalLink, MapPin, MessageCircle, Phone, User } from 'lucide-react';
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

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-sm border border-mz-taupe bg-mz-white p-6 text-start sm:p-8 lg:col-span-6">
          <h2 className="border-b border-mz-taupe pb-3 font-display text-2xl font-medium text-mz-navy">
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

          <div className="mt-7 flex flex-wrap gap-3">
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
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{t.showroom.directionsCta}</span>
            </ButtonLink>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-mz-taupe bg-mz-beige/60">
            <Image
              src={
                hasShowroomImage
                  ? '/images/showroom/showroom-interior.jpg'
                  : '/images/hero/hero-mirror.jpg'
              }
              alt={t.home.showroomImageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="rounded-sm border border-mz-taupe bg-mz-ivory p-6 text-start">
            <h2 className="font-display text-2xl font-medium text-mz-navy">
              {t.showroom.mapCardTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-mz-charcoal/75">
              {t.showroom.mapCardNote}
            </p>
            <a
              href={BUSINESS_INFO.directionsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-mz-navy underline underline-offset-4 hover:text-mz-bronze"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{t.showroom.mapCardLink}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
