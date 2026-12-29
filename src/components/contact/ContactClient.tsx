'use client';

import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, ExternalLink, MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { InlineAlert } from '@/components/ui/InlineAlert';
import { Input } from '@/components/ui/Input';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { BUSINESS_INFO } from '@/lib/constants/business';
import { ENQUIRY_TYPES } from '@/lib/constants/options';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type { ApiErrorResponse, EnquirySuccessResponse, EnquiryType } from '@/types/enquiry';

export function ContactClient() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const submittingRef = useRef(false);

  const initialType = searchParams.get('enquiryType');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(
    initialType && ENQUIRY_TYPES.includes(initialType as EnquiryType)
      ? (initialType as EnquiryType)
      : 'Product Enquiry',
  );
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<{ title: string; message: string } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<EnquirySuccessResponse | null>(null);

  const whatsappUrl = buildWhatsAppUrl({
    note: message.trim() || `${enquiryType} enquiry`,
    enquiryReference: confirmation?.enquiryReference ?? null,
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setSubmitError(null);
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) errors.fullName = 'Full name is required.';
    if (mobile.trim().length < 7) errors.mobile = 'Please enter a valid mobile number.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 3) errors.message = 'Please enter your message.';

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

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          fullName: fullName.trim(),
          mobile: mobile.trim(),
          email: email.trim() || null,
          enquiryType,
          message: message.trim(),
          website,
        }),
      });
      const data = (await response.json()) as EnquirySuccessResponse | ApiErrorResponse;
      if (!response.ok || !data.ok) {
        const err = data as ApiErrorResponse;
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setSubmitError({
          title:
            response.status === 503
              ? t.quote.backendUnavailableTitle
              : t.quote.submitFailedTitle,
          message: err.message || t.quote.networkErrorMessage,
        });
        return;
      }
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <SectionHeading
        as="h1"
        eyebrow={t.contact.eyebrow}
        title={t.contact.heading}
        description={t.contact.description}
      />

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Verified Contact Info */}
        <div className="h-fit rounded-sm border border-mz-taupe bg-mz-beige/45 p-6 text-start sm:p-8 lg:col-span-5">
          <h2 className="border-b border-mz-taupe pb-3 font-display text-2xl font-medium text-mz-navy">
            {t.contact.detailsTitle}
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
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <div>
                <dt className="text-xs text-mz-charcoal/65">{t.showroom.phoneLabel}</dt>
                <dd>
                  <a
                    href={BUSINESS_INFO.phoneHref}
                    className="mz-ltr-inline font-semibold text-mz-navy underline-offset-4 hover:underline"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
              <div>
                <dt className="text-xs text-mz-charcoal/65">{t.showroom.addressLabel}</dt>
                <dd className="mz-ltr-inline text-mz-charcoal">
                  Shop No. {BUSINESS_INFO.shopNumber}
                  <br />
                  {BUSINESS_INFO.locationLine1}
                  <br />
                  {BUSINESS_INFO.locationLine2}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-8 flex flex-col gap-2.5">
            <ButtonLink href={BUSINESS_INFO.phoneHref} variant="primary" size="md" className="w-full">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{t.contact.callCta}</span>
              <span className="mz-ltr-inline">{BUSINESS_INFO.phoneDisplay}</span>
            </ButtonLink>
            <ButtonLink href={whatsappUrl} external variant="whatsapp" size="md" className="w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.contact.whatsappCta}</span>
            </ButtonLink>
            <ButtonLink
              href={BUSINESS_INFO.directionsSearchUrl}
              external
              variant="secondary"
              size="md"
              className="w-full"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>{t.contact.directionsCta}</span>
            </ButtonLink>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-sm border border-mz-taupe bg-mz-white p-6 text-start sm:p-8 lg:col-span-7">
          {confirmation ? (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-sm border border-emerald-800/30 bg-emerald-50 text-emerald-900">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-3xl font-medium text-mz-navy">
                {t.contact.confirmationHeading}
              </h2>
              <p className="mt-2 max-w-md text-sm text-mz-charcoal/80">
                {t.contact.confirmationBody}
              </p>
              <div className="mt-5 rounded-sm border border-mz-taupe bg-mz-ivory px-6 py-3">
                <span className="block text-[11px] text-mz-charcoal/65 uppercase">
                  {t.contact.confirmationRefLabel}
                </span>
                <span className="mz-ltr-inline font-mono text-base font-semibold text-mz-navy">
                  {confirmation.enquiryReference}
                </span>
              </div>
              <Button
                variant="secondary"
                size="md"
                className="mt-6"
                onClick={() => {
                  setConfirmation(null);
                  setMessage('');
                }}
              >
                {t.contact.confirmationNewMessage}
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
              className="flex flex-col gap-5"
            >
              <div>
                <h2 className="font-display text-2xl font-medium text-mz-navy">
                  {t.contact.formTitle}
                </h2>
                <p className="mt-1 text-sm text-mz-charcoal/75">{t.contact.formDescription}</p>
              </div>

              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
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
                    <span>{t.contact.whatsappCta}</span>
                  </a>
                </InlineAlert>
              ) : null}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input
                  id="contact-full-name"
                  label={t.forms.fullNameLabel}
                  placeholder={t.forms.fullNamePlaceholder}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  error={fieldErrors.fullName}
                  required
                />
                <Input
                  id="contact-mobile"
                  label={t.forms.mobileLabel}
                  placeholder={t.forms.mobilePlaceholder}
                  dir="ltr"
                  value={mobile}
                  onChange={(event) => setMobile(event.target.value)}
                  error={fieldErrors.mobile}
                  required
                />
                <Input
                  id="contact-email"
                  type="email"
                  label={t.forms.emailLabel}
                  placeholder={t.forms.emailPlaceholder}
                  optionalLabel={t.forms.optionalLabel}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  error={fieldErrors.email}
                />
                <Select
                  id="contact-enquiry-type"
                  label={t.contact.enquiryTypeLabel}
                  value={enquiryType}
                  onChange={(event) => setEnquiryType(event.target.value as EnquiryType)}
                  options={ENQUIRY_TYPES.map((type) => ({ value: type, label: type }))}
                  required
                />
              </div>

              <Textarea
                id="contact-message"
                label={t.contact.messageLabel}
                placeholder={t.contact.messagePlaceholder}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                error={fieldErrors.message}
                rows={5}
                required
              />

              <div className="flex flex-wrap gap-3 pt-1">
                <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? t.contact.submittingCta : t.contact.submitCta}
                </Button>
                <ButtonLink href={whatsappUrl} external variant="whatsapp" size="lg">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.contact.whatsappCta}</span>
                </ButtonLink>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
