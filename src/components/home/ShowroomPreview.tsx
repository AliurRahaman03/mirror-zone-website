'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MapPin, Phone } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { BUSINESS_INFO } from '@/lib/constants/business';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function ShowroomPreview({ hasShowroomImage }: { hasShowroomImage: boolean }) {
  const { t } = useLanguage();
  const [imageError, setImageError] = useState(false);
  const imageSrc = hasShowroomImage
    ? '/images/showroom/showroom-interior.jpg'
    : '/images/hero/slide-3.webp';

  return (
    <section className="border-t border-mz-taupe bg-mz-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-mz-taupe bg-mz-beige/55 lg:col-span-6">
          {!imageError ? (
            <Image
              src={imageSrc}
              alt={t.home.showroomImageAlt}
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
              <MapPin className="h-7 w-7 text-mz-bronze" aria-hidden="true" />
              <p className="font-display text-2xl font-medium text-mz-navy">
                Dragon Mart 1 · Shop {BUSINESS_INFO.shopNumber}
              </p>
              <p className="text-xs text-mz-charcoal/70">{BUSINESS_INFO.locationLine1}</p>
            </div>
          )}
        </div>

        <div className="text-start lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.18em] text-mz-bronze uppercase">
            {t.home.showroomEyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-mz-navy sm:text-4xl">
            {t.home.showroomHeading}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
            {t.home.showroomDescription}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 border-s-2 border-mz-bronze ps-4 text-sm text-mz-charcoal/85">
            <p className="mz-ltr-inline font-medium text-mz-navy">
              {BUSINESS_INFO.fullAddress}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-mz-bronze" aria-hidden="true" />
              <a
                href={BUSINESS_INFO.phoneHref}
                className="mz-ltr-inline hover:underline"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/showroom" variant="primary" size="md">
              {t.home.showroomCta}
            </ButtonLink>
            <ButtonLink
              href={BUSINESS_INFO.directionsSearchUrl}
              external
              variant="secondary"
              size="md"
            >
              {t.home.showroomDirections}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
