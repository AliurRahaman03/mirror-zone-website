import { Suspense } from 'react';
import type { Metadata } from 'next';
import { QuoteFormClient } from '@/components/quote/QuoteFormClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Request a Custom Mirror Quote — Mirror Emirates Dubai',
  description:
    'Share your custom mirror width, height, and measurement unit (cm, mm, or in), preferred finish, installation needs, and optional reference photo for a tailored quotation.',
  path: '/quote',
  keywords: [
    'Custom Mirrors Dubai',
    'Custom Made Mirrors UAE',
    'Mirror Installation Dubai',
    'Wholesale Mirrors Dubai',
  ],
});

export default function QuotePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-sm text-mz-charcoal/70">Loading quote form…</div>}>
      <QuoteFormClient />
    </Suspense>
  );
}
