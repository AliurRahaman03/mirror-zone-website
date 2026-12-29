'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/collections/ProductCard';
import { ProductDetailModal } from '@/components/collections/ProductDetailModal';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Select } from '@/components/ui/Select';
import { CATALOGUE_PRODUCTS } from '@/lib/data/catalogue';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { ProductSortOption, PublicProduct } from '@/types/product';

function matchesToken(value: string | null, filter: string): boolean {
  if (!filter) {
    return true;
  }
  const normalizedFilter = filter.trim().toLowerCase();
  const normalizedValue = (value ?? '').trim().toLowerCase();
  if (normalizedValue === normalizedFilter) {
    return true;
  }
  return normalizedValue
    .split(/[&/,]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .includes(normalizedFilter);
}

const CATEGORY_PILLS = [
  'LED',
  'Square',
  'Round',
  'Oval',
  'Rectangular',
  'Arched',
  'Wavy',
  'Window',
  'Framed',
  'Frameless',
  'Decorative',
  'Bathroom',
] as const;

export function CollectionsClient({
  initialProducts = CATALOGUE_PRODUCTS,
}: {
  initialProducts?: readonly PublicProduct[];
}) {
  const { locale, t } = useLanguage();
  const searchParams = useSearchParams();

  const [sourceProducts, setSourceProducts] = useState<readonly PublicProduct[]>(initialProducts);
  const [dataSourceMode, setDataSourceMode] = useState<'loading' | 'live' | 'preview'>('loading');
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [shape, setShape] = useState(searchParams.get('shape') ?? '');
  const [mirrorType, setMirrorType] = useState(searchParams.get('mirrorType') ?? '');
  const [customOnly, setCustomOnly] = useState(false);
  const [sort, setSort] = useState<ProductSortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<PublicProduct | null>(null);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat !== null) {
      setCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!mobileFiltersOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFiltersOpen]);

  // Connect to live GET /api/products endpoint; honestly indicate preview mode on 503.
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    if (shape) params.set('shape', shape);
    if (mirrorType) params.set('mirrorType', mirrorType);
    if (customOnly) params.set('customizable', 'true');
    if (sort) params.set('sort', sort);

    fetch(`/api/products?${params.toString()}`, { signal: controller.signal })
      .then(async (res) => {
        if (res.ok) {
          const body = (await res.json()) as { ok?: boolean; products?: PublicProduct[] };
          if (body.ok && Array.isArray(body.products)) {
            setSourceProducts(body.products);
            setDataSourceMode('live');
            return;
          }
        }
        setSourceProducts(initialProducts);
        setDataSourceMode('preview');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSourceProducts(initialProducts);
          setDataSourceMode('preview');
        }
      });

    return () => {
      controller.abort();
    };
  }, [initialProducts, query, category, shape, mirrorType, customOnly, sort]);

  // Only show facet options actually supported by catalogue data (Section 11).
  const availableShapes = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProducts) {
      for (const token of p.shape.split('/').map((s) => s.trim())) {
        if (token) set.add(token);
      }
    }
    return Array.from(set).sort();
  }, [initialProducts]);

  const availableMirrorTypes = useMemo(() => {
    const set = new Set<string>();
    for (const p of initialProducts) {
      if (p.mirrorType) set.add(p.mirrorType);
    }
    return Array.from(set).sort();
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    // When backed by live GET /api/products, the server already applied filters & sorting.
    if (dataSourceMode === 'live') {
      return [...sourceProducts];
    }

    const qLower = query.trim().toLowerCase();

    const list = sourceProducts
      .filter((p) => matchesToken(p.category, category))
      .filter((p) => matchesToken(p.shape, shape))
      .filter((p) => matchesToken(p.mirrorType, mirrorType))
      .filter((p) => (customOnly ? p.customSizeAvailable : true))
      .filter((p) => {
        if (!qLower) return true;
        return [
          p.name,
          p.nameAr ?? '',
          p.category,
          p.categoryAr ?? '',
          p.shape,
          p.mirrorType ?? '',
          p.description,
          p.descriptionAr ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(qLower);
      });

    return [...list].sort((a, b) => {
      const nameA = locale === 'ar' && a.nameAr ? a.nameAr : a.name;
      const nameB = locale === 'ar' && b.nameAr ? b.nameAr : b.name;
      if (sort === 'name_asc') return nameA.localeCompare(nameB, locale);
      if (sort === 'name_desc') return nameB.localeCompare(nameA, locale);
      return a.sortOrder - b.sortOrder;
    });
  }, [dataSourceMode, sourceProducts, query, category, shape, mirrorType, customOnly, sort, locale]);

  const hasActiveFilters = Boolean(query || category || shape || mirrorType || customOnly);

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setShape('');
    setMirrorType('');
    setCustomOnly(false);
    setSort('featured');
  };

  const renderFilterControls = (idPrefix: string) => (
    <div className="flex flex-col gap-5 text-start">
      <Select
        id={`${idPrefix}-category`}
        label={t.collections.filterCategory}
        placeholder={t.collections.allCategories}
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        options={CATEGORY_PILLS.map((c) => ({ value: c, label: c }))}
      />

      <Select
        id={`${idPrefix}-shape`}
        label={t.collections.filterShape}
        placeholder={t.collections.allCategories}
        value={shape}
        onChange={(event) => setShape(event.target.value)}
        options={availableShapes.map((s) => ({ value: s, label: s }))}
      />

      {availableMirrorTypes.length > 0 ? (
        <Select
          id={`${idPrefix}-mirror-type`}
          label={t.collections.filterMirrorType}
          placeholder={t.collections.allCategories}
          value={mirrorType}
          onChange={(event) => setMirrorType(event.target.value)}
          options={availableMirrorTypes.map((m) => ({ value: m, label: m }))}
        />
      ) : null}

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-mz-navy">
          {t.collections.filterCustomSize}
        </span>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-mz-charcoal">
          <input
            type="checkbox"
            checked={customOnly}
            onChange={(event) => setCustomOnly(event.target.checked)}
            className="h-4 w-4 accent-mz-navy"
          />
          <span>{t.collections.filterCustomOnly}</span>
        </label>
      </div>

      {hasActiveFilters ? (
        <Button variant="bronze" size="sm" onClick={clearFilters} className="w-full">
          {t.collections.clearFilters}
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionHeading
        as="h1"
        eyebrow={t.collections.eyebrow}
        title={t.collections.heading}
        description={t.collections.description}
      />

      {/* Category navigation pills */}
      <nav
        aria-label={t.collections.filterCategory}
        className="mt-8 flex flex-wrap gap-2 border-b border-mz-taupe pb-5"
      >
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`rounded-sm border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
            category === ''
              ? 'border-mz-navy bg-mz-navy text-mz-white'
              : 'border-mz-taupe bg-mz-white text-mz-charcoal hover:border-mz-bronze'
          }`}
        >
          {t.collections.allCategories}
        </button>
        {CATEGORY_PILLS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-sm border px-3.5 py-1.5 text-xs font-medium tracking-wide transition-colors ${
              category.toLowerCase() === cat.toLowerCase()
                ? 'border-mz-navy bg-mz-navy text-mz-white'
                : 'border-mz-taupe bg-mz-white text-mz-charcoal hover:border-mz-bronze'
            }`}
          >
            {cat}
          </button>
        ))}
      </nav>

      {/* Search + Sort + Mobile filter toggle */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <label htmlFor="collections-search" className="sr-only">
            {t.collections.searchLabel}
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-mz-charcoal/55"
            aria-hidden="true"
          />
          <input
            id="collections-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.collections.searchPlaceholder}
            className="w-full rounded-sm border border-mz-taupe bg-mz-white py-2.5 ps-10 pe-4 text-sm text-mz-charcoal placeholder:text-mz-charcoal/45 focus:border-mz-navy focus:outline-none"
          />
        </div>

        <div className="flex items-end gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex h-[42px] items-center gap-2 rounded-sm border border-mz-taupe bg-mz-white px-4 text-xs font-medium text-mz-navy hover:border-mz-bronze lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-mz-bronze" aria-hidden="true" />
            <span>{t.collections.filtersTitle}</span>
          </button>
          <div className="w-44">
            <Select
              id="collections-sort"
              label={t.collections.sortLabel}
              value={sort}
              onChange={(event) => setSort(event.target.value as ProductSortOption)}
              options={[
                { value: 'featured', label: t.collections.sortFeatured },
                { value: 'name_asc', label: t.collections.sortNameAsc },
                { value: 'name_desc', label: t.collections.sortNameDesc },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Main Layout: Desktop sidebar + Product grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside
          aria-label={t.collections.filtersTitle}
          className="hidden h-fit rounded-sm border border-mz-taupe bg-mz-white p-6 lg:col-span-3 lg:block"
        >
          <h2 className="mb-5 border-b border-mz-taupe pb-3 text-xs font-medium tracking-[0.16em] text-mz-bronze uppercase">
            {t.collections.filtersTitle}
          </h2>
          {renderFilterControls('desktop')}
        </aside>

        <div className="lg:col-span-9">
          {dataSourceMode === 'preview' ? (
            <InlineAlert
              variant="info"
              title={t.collections.previewBannerTitle}
              className="mb-5"
            >
              {t.collections.previewBannerText}
            </InlineAlert>
          ) : null}

          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-start text-xs text-mz-charcoal/65">
              {filteredProducts.length} {t.collections.resultsCountLabel}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-mz-navy underline underline-offset-4 hover:text-mz-bronze"
              >
                {t.collections.clearFilters}
              </button>
            ) : null}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={setActiveProduct}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={t.collections.emptyTitle}
              description={t.collections.emptyDescription}
              actionLabel={t.collections.clearFilters}
              onAction={clearFilters}
              secondaryAction={
                <ButtonLink href="/quote" variant="primary" size="sm">
                  {t.home.promoCta}
                </ButtonLink>
              }
            />
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer (portaled to document.body to avoid containing-block issues) */}
      {mobileFiltersOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label={t.collections.filtersTitle}
            >
              <div
                className="fixed inset-0 bg-mz-navy/45 backdrop-blur-[1px]"
                onClick={() => setMobileFiltersOpen(false)}
                aria-hidden="true"
              />
              <div className="fixed inset-y-0 end-0 flex h-[100dvh] w-full max-w-xs flex-col overflow-y-auto border-s border-mz-taupe bg-mz-ivory p-6 shadow-xl">
                <div className="flex items-center justify-between border-b border-mz-taupe pb-4">
                  <h2 className="font-display text-2xl font-medium text-mz-navy">
                    {t.collections.filtersTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label={t.a11y.closeFilters}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-mz-taupe bg-mz-white text-mz-navy"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-6">{renderFilterControls('mobile')}</div>
              </div>
            </div>,
            document.body,
          )
        : null}

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
