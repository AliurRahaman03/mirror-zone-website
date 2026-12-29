'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildQuoteHref } from '@/lib/quote-link';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type { PublicProduct } from '@/types/product';

export function ProductDetailModal({
  product,
  onClose,
}: {
  product: PublicProduct | null;
  onClose: () => void;
}) {
  const { locale, t } = useLanguage();
  const [liveProduct, setLiveProduct] = useState<PublicProduct | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setSelectedSize('');
    setSelectedColour('');
    setLiveProduct(product);

    if (!product) {
      return;
    }

    const controller = new AbortController();
    setIsLoadingDetail(true);

    fetch(`/api/products/${encodeURIComponent(product.slug)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; product?: PublicProduct };
        if (data.ok && data.product) {
          setLiveProduct(data.product);
        }
      })
      .catch(() => {
        // Keep passed product preview on abort or offline/unconfigured backend.
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingDetail(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [product]);

  useEffect(() => {
    if (!product) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  const active = liveProduct ?? product;
  if (!active || typeof document === 'undefined') {
    return null;
  }

  const displayName =
    locale === 'ar' && active.nameAr ? active.nameAr : active.name;
  const displayCategory =
    locale === 'ar' && active.categoryAr ? active.categoryAr : active.category;
  const displayDescription =
    locale === 'ar' && active.descriptionAr
      ? active.descriptionAr
      : active.description;

  const colourLabels: Record<string, string> = {
    black: t.product.colourBlack,
    white: t.product.colourWhite,
    gold: t.product.colourGold,
  };

  const quoteHref = buildQuoteHref({
    product: active,
    selectedSize: selectedSize || null,
    selectedColour: selectedColour || null,
  });

  const whatsappUrl = buildWhatsAppUrl({
    productName: active.name,
    selectedStandardSize: selectedSize || null,
    colour: selectedColour || null,
  });

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} — ${t.collections.modalTitleSuffix}`}
    >
      <div
        className="fixed inset-0 bg-mz-navy/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 grid max-h-[90svh] w-full max-w-3xl grid-cols-1 overflow-y-auto rounded-sm border border-mz-taupe bg-mz-ivory shadow-2xl md:grid-cols-2">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.a11y.closeDialog}
          className="absolute top-3 end-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-mz-taupe bg-mz-white text-mz-navy transition-colors hover:border-mz-bronze hover:bg-mz-beige/50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative min-h-[260px] bg-mz-beige/60 md:min-h-[420px]">
          {active.imageUrl ? (
            <Image
              src={active.imageUrl}
              alt={displayName}
              fill
              sizes="(max-width: 768px) 100vw, 384px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="flex h-24 w-20 items-center justify-center border border-mz-bronze/55 bg-mz-ivory/80">
                <Sparkles className="h-6 w-6 text-mz-bronze" aria-hidden="true" />
              </div>
              <p className="text-xs text-mz-charcoal/65">{t.product.photoPlaceholder}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col p-6 text-start md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{displayCategory}</Badge>
            {active.customSizeAvailable ? (
              <Badge variant="bronze">{t.product.customSizeBadge}</Badge>
            ) : null}
          </div>

          <h2 className="mt-3 font-display text-3xl font-medium text-mz-navy">
            {displayName}
          </h2>
          {isLoadingDetail ? (
            <p className="mt-2 text-xs text-mz-bronze">{t.collections.loadingLabel}</p>
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-mz-charcoal/80">
            {displayDescription}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-mz-charcoal/60">
            {t.collections.modalStandardSizesHint}
          </p>

          <div className="mt-5 flex flex-col gap-4">
            <Select
              id="modal-standard-size"
              label={t.collections.modalSelectSize}
              placeholder="—"
              value={selectedSize}
              onChange={(event) => setSelectedSize(event.target.value)}
              options={active.availableSizes.map((size) => ({
                value: size,
                label: active.availableSizesUnit
                  ? `${size} ${active.availableSizesUnit}`
                  : size,
              }))}
            />

            {active.availableColours.length > 0 ? (
              <Select
                id="modal-colour"
                label={t.collections.modalSelectColour}
                placeholder="—"
                value={selectedColour}
                onChange={(event) => setSelectedColour(event.target.value)}
                options={active.availableColours.map((colour) => ({
                  value: colour,
                  label: colourLabels[colour.toLowerCase()] ?? colour,
                }))}
              />
            ) : null}
          </div>

          <div className="mt-auto flex flex-col gap-2.5 pt-6">
            <ButtonLink href={quoteHref} variant="primary" size="md" className="w-full">
              {t.collections.modalCustomiseCta}
            </ButtonLink>
            <ButtonLink
              href={whatsappUrl}
              external
              variant="whatsapp"
              size="md"
              className="w-full"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.collections.modalWhatsappCta}</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
