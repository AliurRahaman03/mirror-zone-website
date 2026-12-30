'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function CategoryGrid({
  availableImages,
}: {
  availableImages: readonly string[];
}) {
  const { t } = useLanguage();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldRenderImage = (path: string) =>
    availableImages.includes(path) && !failedImages[path];

  const categories = [
    { key: 'Wavy', label: t.footer.catWavy, image: '/images/categories/cat-wavy.jpg' },
    { key: 'Round', label: t.footer.catRound, image: '/images/categories/cat-round.jpg' },
    { key: 'LED', label: t.footer.catBacklit, image: '/images/categories/cat-backlit.jpg' },
    { key: 'Window', label: t.footer.catWindow, image: '/images/categories/cat-window.jpg' },
    { key: 'Framed', label: t.footer.catFramed, image: '/images/categories/cat-framed.jpg' },
    { key: 'Frameless', label: t.footer.catFrameless, image: '/images/categories/cat-frameless.jpg' },
    { key: 'Decorative', label: t.footer.catDecorative, image: '/images/categories/cat-decorative.jpg' },
    { key: 'Bathroom', label: t.footer.catBathroom, image: '/images/categories/cat-bathroom.jpg' },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <SectionHeading
        eyebrow={t.home.catEyebrow}
        title={t.home.catHeading}
        description={t.home.catDescription}
      />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.key}
            href={`/collections?category=${encodeURIComponent(cat.key)}`}
            className="group flex flex-col overflow-hidden rounded-sm border border-mz-taupe bg-mz-white transition-colors duration-200 hover:border-mz-bronze"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-mz-beige/65">
              {shouldRenderImage(cat.image) ? (
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [cat.image]: true }))
                  }
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6">
                  <div className="h-28 w-20 rounded-t-full border border-mz-bronze/60 bg-mz-ivory/75 transition-transform duration-300 group-hover:scale-105" />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-4 py-3.5 text-start">
              <span className="font-display text-lg font-medium text-mz-navy sm:text-xl">
                {cat.label}
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-mz-bronze transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
