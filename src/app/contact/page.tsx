import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ContactClient } from '@/components/contact/ContactClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Mirror Emirates — Dragon Mart 1, Dubai | +971 52 847 8251',
  description:
    'Contact S.M MIKAT at Mirror Emirates (+971 52 847 8251), Shop No. FAD06, Dragon Mart 1, Near FB Gate, Dubai, UAE for custom mirror quotations, wholesale, or installation enquiries.',
  path: '/contact',
  keywords: [
    'Mirror Emirates Contact',
    'Mirror Shop Dragon Mart',
    'Wholesale Mirrors Dubai',
    'Mirror Installation Dubai',
  ],
});

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-sm text-mz-charcoal/70">Loading contact form…</div>}>
      <ContactClient />
    </Suspense>
  );
}
