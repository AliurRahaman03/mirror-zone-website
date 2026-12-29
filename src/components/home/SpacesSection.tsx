'use client';

import Link from 'next/link';
import { Building2, Frame, Home, Scissors, Sparkles } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function SpacesSection() {
  const { t } = useLanguage();

  const spaces = [
    { icon: Home, title: t.home.spaceLiving, desc: t.home.spaceLivingDesc, href: '/collections?category=Decorative' },
    { icon: Sparkles, title: t.home.spaceBathroom, desc: t.home.spaceBathroomDesc, href: '/collections?category=LED' },
    { icon: Scissors, title: t.home.spaceSalon, desc: t.home.spaceSalonDesc, href: '/quote?intendedUse=Salon' },
    { icon: Building2, title: t.home.spaceCommercial, desc: t.home.spaceCommercialDesc, href: '/quote?intendedUse=Commercial' },
    { icon: Frame, title: t.home.spaceDecorative, desc: t.home.spaceDecorativeDesc, href: '/collections' },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionHeading
        eyebrow={t.home.spacesEyebrow}
        title={t.home.spacesHeading}
        description={t.home.spacesDescription}
      />
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {spaces.map((space) => {
          const Icon = space.icon;
          return (
            <Link
              key={space.title}
              href={space.href}
              className="group flex flex-col rounded-sm border border-mz-taupe bg-mz-white p-6 text-start transition-colors duration-200 hover:border-mz-bronze"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center border border-mz-bronze/55 bg-mz-ivory text-mz-navy">
                <Icon className="h-4 w-4 text-mz-bronze" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-medium leading-snug text-mz-navy">
                {space.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-mz-charcoal/75">
                {space.desc}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
