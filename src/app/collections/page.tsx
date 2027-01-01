import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CollectionsClient } from '@/components/collections/CollectionsClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Mirror Collections — Round, LED, Wavy & Framed | Mirror Emirates Dubai',
  description:
    'Browse Mirror Emirates collections in Dubai: LED backlit, square, round, oval, rectangular, and arched mirrors available in standard or custom sizes for quotation.',
  path: '/collections',
  keywords: [
    'Round Mirrors Dubai',
    'Backlit Mirrors Dubai',
    'Wavy Mirrors Dubai',
    'Bathroom Mirrors Dubai',
    'Salon Mirrors Dubai',
  ],
});

export default function CollectionsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-sm text-mz-charcoal/70">Loading collections…</div>}>
      <CollectionsClient />
    </Suspense>
  );
}
