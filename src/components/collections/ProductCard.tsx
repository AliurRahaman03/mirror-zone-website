'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Maximize2, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildQuoteHref } from '@/lib/quote-link';
import type { PublicProduct } from '@/types/product';

export interface ProductCardProps {
  product: PublicProduct;
  onViewDetails?: (product: PublicProduct) => void;
}

export function ProductCard({ product, onViewDetails }: ProductCardProps) {
  const { locale, t } = useLanguage();
  const [imageError, setImageError] = useState(false);

  const displayName =
    locale === 'ar' && product.nameAr ? product.nameAr : product.name;
  const displayCategory =
    locale === 'ar' && product.categoryAr ? product.categoryAr : product.category;
  const displayDescription =
    locale === 'ar' && product.descriptionAr
      ? product.descriptionAr
      : product.description;

  const colourLabels: Record<string, string> = {
    black: t.product.colourBlack,
    white: t.product.colourWhite,
    gold: t.product.colourGold,
  };
  const localizedColours = product.availableColours.map(
    (colour) => colourLabels[colour.toLowerCase()] ?? colour,
  );

  const quoteHref = buildQuoteHref({ product });

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-mz-taupe bg-mz-white transition-colors duration-200 hover:border-mz-bronze">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-mz-beige/60">
        {product.imageUrl && !imageError ? (
          <Image
            src={product.imageUrl}
            alt={displayName}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-20 w-16 items-center justify-center border border-mz-bronze/55 bg-mz-ivory/75">
              <Sparkles className="h-5 w-5 text-mz-bronze" aria-hidden="true" />
            </div>
            <p className="max-w-[180px] text-xs tracking-wide text-mz-charcoal/65">
              {t.product.photoPlaceholder}
            </p>
          </div>
        )}

        {product.customSizeAvailable ? (
          <div className="absolute top-3 start-3">
            <Badge variant="bronze" className="bg-mz-ivory/95 backdrop-blur-xs">
              <Maximize2 className="me-1 h-3 w-3" aria-hidden="true" />
              {t.product.customSizeBadge}
            </Badge>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5 text-start">
        <p className="text-[11px] font-medium tracking-[0.14em] text-mz-bronze uppercase">
          {displayCategory}
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-medium leading-snug text-mz-navy">
          {displayName}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mz-charcoal/75">
          {displayDescription}
        </p>

        <dl className="mt-4 flex flex-col gap-3 border-t border-mz-taupe/70 pt-4 text-xs">
          <div>
            <dt className="font-medium text-mz-navy">{t.product.availableSizes}</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {product.availableSizes.map((size) => (
                <span
                  key={size}
                  className="mz-ltr-inline rounded-sm border border-mz-taupe bg-mz-ivory px-2 py-0.5 text-[11px] text-mz-charcoal"
                >
                  {product.availableSizesUnit ? `${size} ${product.availableSizesUnit}` : size}
                </span>
              ))}
            </dd>
            {product.availableSizesUnit === null ? (
              <p className="mt-1 text-[11px] text-mz-charcoal/55">
                {t.product.unitPendingNote}
              </p>
            ) : null}
          </div>

          <div>
            <dt className="font-medium text-mz-navy">{t.product.availableColours}</dt>
            <dd className="mt-1 text-mz-charcoal/80">
              {localizedColours.length > 0
                ? localizedColours.join(' · ')
                : t.product.unspecifiedColour}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-col gap-2 pt-5">
          {onViewDetails ? (
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => onViewDetails(product)}
            >
              {t.product.viewDetails}
            </Button>
          ) : null}
          <ButtonLink href={quoteHref} variant="primary" size="sm" className="w-full">
            {t.product.customiseCta}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
