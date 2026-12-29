'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, ImagePlus, MessageCircle, Trash2 } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { Input } from '@/components/ui/Input';
import { RadioCardGroup } from '@/components/ui/RadioCardGroup';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import {
  CUSTOMER_TYPES,
  INSTALLATION_OPTIONS,
  INTENDED_USES,
  MEASUREMENT_UNITS,
  MIRROR_CATEGORIES,
} from '@/lib/constants/options';
import { CATALOGUE_PRODUCTS } from '@/lib/data/catalogue';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { MAX_REFERENCE_IMAGE_BYTES } from '@/lib/validation/upload';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type {
  ApiErrorResponse,
  CustomerType,
  EnquirySuccessResponse,
  InstallationRequired,
  IntendedUse,
  MeasurementUnit,
  SizeMode,
} from '@/types/enquiry';
import type { PublicProduct } from '@/types/product';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function QuoteFormClient({
  products = CATALOGUE_PRODUCTS,
}: {
  products?: readonly PublicProduct[];
}) {
  const { locale, t } = useLanguage();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const submittingRef = useRef(false);

  const [catalogueProducts, setCatalogueProducts] =
    useState<readonly PublicProduct[]>(products);

  const initialProductSlug = searchParams.get('product') ?? '';
  const initialProductIdParam = searchParams.get('productId') ?? '';
  const initialProductNameParam = searchParams.get('productName') ?? '';
  const initialQtyParam = searchParams.get('qty') ?? '';
  const initialProduct = useMemo(
    () =>
      catalogueProducts.find((p) => p.slug === initialProductSlug) ??
      catalogueProducts.find((p) => p.id === initialProductIdParam) ??
      null,
    [catalogueProducts, initialProductSlug, initialProductIdParam],
  );

  // Sync live product IDs from GET /api/products when Supabase is configured.
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/products', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) return;
        const body = (await res.json()) as { ok?: boolean; products?: PublicProduct[] };
        if (body.ok && Array.isArray(body.products) && body.products.length > 0) {
          setCatalogueProducts(body.products);
        }
      })
      .catch(() => {
        // Retain static M0–M3 preview list when backend is unconfigured.
      });
    return () => {
      controller.abort();
    };
  }, []);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('Individual');
  const [selectedSlug, setSelectedSlug] = useState(
    initialProduct?.slug ?? initialProductSlug,
  );
  const [mirrorCategory, setMirrorCategory] = useState(
    initialProduct?.category === 'LED' ? 'LED' : '',
  );
  const [shape, setShape] = useState(initialProduct?.shape ?? '');
  const [sizeMode, setSizeMode] = useState<SizeMode>(
    searchParams.get('size') ? 'standard' : 'custom',
  );
  const [selectedStandardSize, setSelectedStandardSize] = useState(
    searchParams.get('size') ?? '',
  );
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [measurementUnit, setMeasurementUnit] = useState<MeasurementUnit>('cm');
  const [colour, setColour] = useState(searchParams.get('colour') ?? '');
  const [quantity, setQuantity] = useState(
    initialQtyParam && /^[1-9]\d*$/.test(initialQtyParam) ? initialQtyParam : '1',
  );
  const [intendedUse, setIntendedUse] = useState<IntendedUse | ''>(
    (searchParams.get('intendedUse') as IntendedUse) || '',
  );
  const [installationRequired, setInstallationRequired] = useState<InstallationRequired>(
    (searchParams.get('installation') as InstallationRequired) || 'Not Sure',
  );
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<{ title: string; message: string } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<EnquirySuccessResponse | null>(null);

  const selectedProduct = useMemo(
    () => catalogueProducts.find((p) => p.slug === selectedSlug) ?? null,
    [catalogueProducts, selectedSlug],
  );

  const displaySelectedProductName = selectedProduct
    ? locale === 'ar' && selectedProduct.nameAr
      ? selectedProduct.nameAr
      : selectedProduct.name
    : initialProductNameParam || null;

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleProductChange = (slug: string) => {
    setSelectedSlug(slug);
    const match = catalogueProducts.find((p) => p.slug === slug);
    if (match) {
      setShape(match.shape);
      if (match.availableSizes.length > 0 && sizeMode === 'standard') {
        setSelectedStandardSize(match.availableSizes[0] ?? '');
      }
      if (match.availableColours.length > 0 && !match.availableColours.includes(colour)) {
        setColour('');
      }
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
      setFileError(t.quote.uploadInvalidType);
      event.target.value = '';
      return;
    }
    if (file.size > MAX_REFERENCE_IMAGE_BYTES) {
      setFileError(t.quote.uploadTooLarge);
      event.target.value = '';
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setReferenceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removeFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setReferenceFile(null);
    setPreviewUrl(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const parsedWidth = customWidth.trim() ? Number(customWidth) : null;
  const parsedHeight = customHeight.trim() ? Number(customHeight) : null;
  const parsedQty = Number(quantity);

  const summaryDimensions =
    sizeMode === 'standard'
      ? selectedStandardSize || '—'
      : sizeMode === 'custom'
        ? parsedWidth && parsedHeight
          ? `${parsedWidth} × ${parsedHeight} ${measurementUnit}`
          : '—'
        : t.forms.sizeUnsure;

  const whatsappUrl = buildWhatsAppUrl({
    productName: selectedProduct?.name ?? (mirrorCategory || null),
    selectedStandardSize: sizeMode === 'standard' ? selectedStandardSize : null,
    customWidth: sizeMode === 'custom' && parsedWidth && parsedWidth > 0 ? parsedWidth : null,
    customHeight: sizeMode === 'custom' && parsedHeight && parsedHeight > 0 ? parsedHeight : null,
    measurementUnit: sizeMode === 'custom' ? measurementUnit : null,
    colour: colour || null,
    quantity: Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : null,
    enquiryReference: confirmation?.enquiryReference ?? null,
    note: additionalRequirements || null,
  });

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) errors.fullName = 'Full name is required.';
    if (mobile.trim().length < 7) errors.mobile = 'Please enter a valid mobile number.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 1 || parsedQty > 10000) {
      errors.quantity = 'Quantity must be a positive whole number.';
    }
    if (sizeMode === 'standard' && !selectedStandardSize.trim()) {
      errors.selectedStandardSize = 'Please select a standard catalogue size.';
    }
    if (sizeMode === 'custom') {
      if (parsedWidth === null || !Number.isFinite(parsedWidth) || parsedWidth < 0.001 || parsedWidth > 10000) {
        errors.customWidth = 'Enter a positive width (0.001–10000).';
      }
      if (parsedHeight === null || !Number.isFinite(parsedHeight) || parsedHeight < 0.001 || parsedHeight > 10000) {
        errors.customHeight = 'Enter a positive height (0.001–10000).';
      }
    }
    return errors;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) {
      return;
    }

    setSubmitError(null);
    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSubmitError({
        title: t.forms.errorBannerTitle,
        message: t.quote.validationSummaryError,
      });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    const payload = {
      source: 'quote' as const,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      email: email.trim() || null,
      customerType,
      enquiryType: selectedProduct ? 'Product Enquiry' : 'Custom Mirror',
      productId: selectedProduct?.id ?? (initialProductIdParam || null),
      mirrorCategory: mirrorCategory || null,
      shape: shape.trim() || null,
      sizeMode,
      selectedStandardSize: sizeMode === 'standard' ? selectedStandardSize : null,
      customWidth: sizeMode === 'custom' ? parsedWidth : null,
      customHeight: sizeMode === 'custom' ? parsedHeight : null,
      measurementUnit: sizeMode === 'custom' ? measurementUnit : null,
      colour: colour.trim() || null,
      quantity: parsedQty,
      intendedUse: intendedUse || null,
      installationRequired,
      additionalRequirements: additionalRequirements.trim() || null,
      website,
    };

    try {
      let response: Response;
      if (referenceFile) {
        const formData = new FormData();
        formData.set('payload', JSON.stringify(payload));
        formData.set('referenceImage', referenceFile);
        response = await fetch('/api/enquiries', { method: 'POST', body: formData });
      } else {
        response = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = (await response.json()) as EnquirySuccessResponse | ApiErrorResponse;
      if (!response.ok || !data.ok) {
        const err = data as ApiErrorResponse;
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
        setSubmitError({
          title:
            response.status === 503
              ? t.quote.backendUnavailableTitle
              : t.quote.submitFailedTitle,
          message: err.message || t.quote.networkErrorMessage,
        });
        return;
      }

      // Only show confirmation after confirmed 201 backend persistence (Section 23 Rule 10).
      setConfirmation(data);
    } catch {
      setSubmitError({
        title: t.quote.submitFailedTitle,
        message: t.quote.networkErrorMessage,
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setSubmitError(null);
    setFieldErrors({});
    setFullName('');
    setMobile('');
    setEmail('');
    setAdditionalRequirements('');
    removeFile();
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="rounded-sm border border-mz-bronze/60 bg-mz-white p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-sm border border-emerald-800/30 bg-emerald-50 text-emerald-900">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-medium tracking-[0.18em] text-mz-bronze uppercase">
            {t.quote.confirmationEyebrow}
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium text-mz-navy sm:text-4xl">
            {t.quote.confirmationHeading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-mz-charcoal/80">
            {t.quote.confirmationBody}
          </p>
          <div className="mt-6 inline-flex flex-col rounded-sm border border-mz-taupe bg-mz-ivory px-6 py-3">
            <span className="text-[11px] tracking-[0.14em] text-mz-charcoal/65 uppercase">
              {t.quote.confirmationRefLabel}
            </span>
            <span className="mz-ltr-inline mt-1 font-mono text-lg font-semibold text-mz-navy">
              {confirmation.enquiryReference}
            </span>
          </div>
          {confirmation.attachmentUploaded ? (
            <p className="mt-4 text-xs text-emerald-900">
              {t.quote.confirmationAttachmentOk}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={whatsappUrl} external variant="whatsapp" size="md">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.quote.whatsappFallbackCta}</span>
            </ButtonLink>
            <Button variant="secondary" size="md" onClick={resetForm}>
              {t.quote.confirmationNewEnquiry}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionHeading
        as="h1"
        eyebrow={t.quote.eyebrow}
        title={t.quote.heading}
        description={t.quote.description}
      />

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isSubmitting}
          className="flex flex-col gap-8 rounded-sm border border-mz-taupe bg-mz-white p-6 sm:p-8 lg:col-span-8"
        >
          {/* Honeypot anti-spam field */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="quote-website">Website</label>
            <input
              id="quote-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          {submitError ? (
            <InlineAlert variant="error" title={submitError.title}>
              <p>{submitError.message}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.quote.whatsappFallbackCta}</span>
              </a>
            </InlineAlert>
          ) : null}

          {/* Section 1: Customer info */}
          <section className="flex flex-col gap-5">
            <h2 className="border-b border-mz-taupe pb-2.5 font-display text-2xl font-medium text-mz-navy">
              {t.quote.customerSectionTitle}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                id="quote-full-name"
                label={t.forms.fullNameLabel}
                placeholder={t.forms.fullNamePlaceholder}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                error={fieldErrors.fullName}
                required
              />
              <Input
                id="quote-mobile"
                label={t.forms.mobileLabel}
                placeholder={t.forms.mobilePlaceholder}
                dir="ltr"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
                error={fieldErrors.mobile}
                required
              />
              <Input
                id="quote-email"
                type="email"
                label={t.forms.emailLabel}
                placeholder={t.forms.emailPlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                error={fieldErrors.email}
              />
              <Select
                id="quote-customer-type"
                label={t.quote.customerTypeLabel}
                value={customerType}
                onChange={(event) => setCustomerType(event.target.value as CustomerType)}
                options={CUSTOMER_TYPES.map((type) => ({ value: type, label: type }))}
                required
              />
            </div>
          </section>

          {/* Section 2: Mirror specs */}
          <section className="flex flex-col gap-5">
            <h2 className="border-b border-mz-taupe pb-2.5 font-display text-2xl font-medium text-mz-navy">
              {t.quote.mirrorSectionTitle}
            </h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Select
                id="quote-product"
                label={t.quote.productSelectLabel}
                placeholder={t.quote.productSelectPlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={selectedSlug}
                onChange={(event) => handleProductChange(event.target.value)}
                options={catalogueProducts.map((p) => ({
                  value: p.slug,
                  label: locale === 'ar' && p.nameAr ? p.nameAr : p.name,
                }))}
              />
              <Select
                id="quote-category"
                label={t.forms.categoryLabel}
                placeholder={t.forms.categoryPlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={mirrorCategory}
                onChange={(event) => setMirrorCategory(event.target.value)}
                options={MIRROR_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
              <Input
                id="quote-shape"
                label={t.quote.shapeLabel}
                placeholder={t.quote.shapePlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={shape}
                onChange={(event) => setShape(event.target.value)}
              />
              <Input
                id="quote-colour"
                label={t.quote.colourLabel}
                placeholder={t.quote.colourPlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={colour}
                onChange={(event) => setColour(event.target.value)}
              />
              <Select
                id="quote-intended-use"
                label={t.quote.intendedUseLabel}
                placeholder={t.quote.intendedUsePlaceholder}
                optionalLabel={t.forms.optionalLabel}
                value={intendedUse}
                onChange={(event) => setIntendedUse(event.target.value as IntendedUse | '')}
                options={INTENDED_USES.map((u) => ({ value: u, label: u }))}
              />
              <Select
                id="quote-installation"
                label={t.quote.installRequiredLabel}
                value={installationRequired}
                onChange={(event) =>
                  setInstallationRequired(event.target.value as InstallationRequired)
                }
                options={INSTALLATION_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
              />
            </div>
          </section>

          {/* Section 3: Sizing */}
          <section className="flex flex-col gap-5">
            <h2 className="border-b border-mz-taupe pb-2.5 font-display text-2xl font-medium text-mz-navy">
              {t.quote.sizeSectionTitle}
            </h2>

            <RadioCardGroup
              name="quote-size-mode"
              legend={t.forms.sizeModeLabel}
              value={sizeMode}
              onChange={setSizeMode}
              options={[
                {
                  value: 'standard',
                  label: t.forms.sizeStandard,
                  description: t.forms.sizeStandardDesc,
                },
                {
                  value: 'custom',
                  label: t.forms.sizeCustom,
                  description: t.forms.sizeCustomDesc,
                },
                {
                  value: 'unsure',
                  label: t.forms.sizeUnsure,
                  description: t.forms.sizeUnsureDesc,
                },
              ]}
            />

            {sizeMode === 'standard' ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {selectedProduct && selectedProduct.availableSizes.length > 0 ? (
                  <Select
                    id="quote-standard-size"
                    label={t.quote.standardSizeSelectLabel}
                    placeholder={t.quote.standardSizePlaceholder}
                    value={selectedStandardSize}
                    onChange={(event) => setSelectedStandardSize(event.target.value)}
                    error={fieldErrors.selectedStandardSize}
                    hint={t.product.unitPendingNote}
                    required
                    options={selectedProduct.availableSizes.map((s) => ({
                      value: s,
                      label: s,
                    }))}
                  />
                ) : (
                  <Input
                    id="quote-standard-size"
                    label={t.quote.standardSizeSelectLabel}
                    placeholder="e.g., 60 × 80"
                    dir="ltr"
                    value={selectedStandardSize}
                    onChange={(event) => setSelectedStandardSize(event.target.value)}
                    error={fieldErrors.selectedStandardSize}
                    hint={t.product.unitPendingNote}
                    required
                  />
                )}
                <Input
                  id="quote-quantity-std"
                  type="number"
                  min={1}
                  max={10000}
                  step={1}
                  label={t.forms.quantityLabel}
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  error={fieldErrors.quantity}
                  required
                />
              </div>
            ) : null}

            {sizeMode === 'custom' ? (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Input
                    id="quote-width"
                    type="number"
                    min={0.001}
                    max={10000}
                    step="0.001"
                    dir="ltr"
                    label={t.forms.widthLabel}
                    placeholder="120.5"
                    value={customWidth}
                    onChange={(event) => setCustomWidth(event.target.value)}
                    error={fieldErrors.customWidth}
                    required
                  />
                  <Input
                    id="quote-height"
                    type="number"
                    min={0.001}
                    max={10000}
                    step="0.001"
                    dir="ltr"
                    label={t.forms.heightLabel}
                    placeholder="80.25"
                    value={customHeight}
                    onChange={(event) => setCustomHeight(event.target.value)}
                    error={fieldErrors.customHeight}
                    required
                  />
                  <Select
                    id="quote-unit"
                    label={t.forms.unitLabel}
                    value={measurementUnit}
                    onChange={(event) =>
                      setMeasurementUnit(event.target.value as MeasurementUnit)
                    }
                    options={MEASUREMENT_UNITS.map((u) => ({ value: u, label: u }))}
                    required
                  />
                  <Input
                    id="quote-quantity-custom"
                    type="number"
                    min={1}
                    max={10000}
                    step={1}
                    dir="ltr"
                    label={t.forms.quantityLabel}
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    error={fieldErrors.quantity}
                    required
                  />
                </div>
                <p className="text-xs text-mz-charcoal/65">{t.quote.customSizeNote}</p>
              </div>
            ) : null}

            {sizeMode === 'unsure' ? (
              <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
                <InlineAlert variant="info" title={t.forms.sizeUnsure}>
                  {t.quote.unsureNote}
                </InlineAlert>
                <Input
                  id="quote-quantity-unsure"
                  type="number"
                  min={1}
                  max={10000}
                  step={1}
                  dir="ltr"
                  label={t.forms.quantityLabel}
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  error={fieldErrors.quantity}
                  required
                />
              </div>
            ) : null}

            <Textarea
              id="quote-notes"
              label={t.forms.notesLabel}
              placeholder={t.forms.notesPlaceholder}
              optionalLabel={t.forms.optionalLabel}
              value={additionalRequirements}
              onChange={(event) => setAdditionalRequirements(event.target.value)}
            />
          </section>

          {/* Section 4: Optional Reference Image */}
          <section className="flex flex-col gap-4">
            <h2 className="border-b border-mz-taupe pb-2.5 font-display text-2xl font-medium text-mz-navy">
              {t.quote.uploadSectionTitle}
            </h2>
            <div className="flex flex-col gap-3 rounded-sm border border-dashed border-mz-bronze/70 bg-mz-ivory/70 p-5 text-start">
              <label
                htmlFor="quote-reference-image"
                className="flex cursor-pointer items-center gap-3 text-sm font-medium text-mz-navy"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center border border-mz-bronze/55 bg-mz-white text-mz-bronze">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  {t.quote.uploadLabel}
                  <span className="block text-xs font-normal text-mz-charcoal/65">
                    {t.quote.uploadHint}
                  </span>
                </span>
              </label>
              <input
                ref={fileInputRef}
                id="quote-reference-image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="text-xs text-mz-charcoal file:me-3 file:rounded-sm file:border file:border-mz-taupe file:bg-mz-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-mz-navy"
              />
              {fileError ? (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {fileError}
                </p>
              ) : null}
              {previewUrl && referenceFile ? (
                <div className="mt-2 flex items-center gap-4 rounded-sm border border-mz-taupe bg-mz-white p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={referenceFile.name}
                    className="h-16 w-16 rounded-sm object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate font-medium text-mz-navy">{referenceFile.name}</p>
                    <p className="text-mz-charcoal/60">
                      {(referenceFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    aria-label={t.quote.uploadRemove}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-mz-taupe text-mz-charcoal hover:border-red-700 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </section>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
              {isSubmitting ? t.quote.submittingCta : t.quote.submitCta}
            </Button>
            <ButtonLink href={whatsappUrl} external variant="whatsapp" size="lg">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.quote.whatsappFallbackCta}</span>
            </ButtonLink>
          </div>
        </form>

        {/* Visual Pre-Submission Summary */}
        <aside className="h-fit rounded-sm border border-mz-bronze/55 bg-mz-beige/40 p-6 text-start lg:sticky lg:top-24 lg:col-span-4">
          <h2 className="border-b border-mz-taupe pb-3 font-display text-2xl font-medium text-mz-navy">
            {t.quote.summaryTitle}
          </h2>
          <dl className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryProduct}</dt>
              <dd className="text-end font-medium text-mz-navy">
                {displaySelectedProductName ?? '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryCategory}</dt>
              <dd className="text-end font-medium text-mz-navy">{mirrorCategory || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryShape}</dt>
              <dd className="text-end font-medium text-mz-navy">{shape || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3 border-y border-mz-taupe py-3">
              <dt className="text-mz-charcoal/70">{t.quote.summarySizing}</dt>
              <dd className="mz-ltr-inline text-end font-semibold text-mz-navy">
                {summaryDimensions}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryColour}</dt>
              <dd className="text-end font-medium text-mz-navy">{colour || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryQuantity}</dt>
              <dd className="mz-ltr-inline text-end font-medium text-mz-navy">
                {Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryUse}</dt>
              <dd className="text-end font-medium text-mz-navy">{intendedUse || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryInstallation}</dt>
              <dd className="text-end font-medium text-mz-navy">{installationRequired}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-mz-charcoal/70">{t.quote.summaryAttachment}</dt>
              <dd className="truncate text-end font-medium text-mz-navy">
                {referenceFile ? referenceFile.name : t.quote.summaryNoAttachment}
              </dd>
            </div>
          </dl>

          <p className="mt-5 border-t border-mz-taupe pt-4 text-xs leading-relaxed text-mz-charcoal/70">
            {t.forms.infoBannerText}
          </p>
        </aside>
      </div>
    </div>
  );
}
