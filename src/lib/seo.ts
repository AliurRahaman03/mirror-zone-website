import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/lib/constants/business';

export const PUBLIC_ROUTES = [
  '/',
  '/collections',
  '/quote',
  '/showroom',
  '/contact',
] as const;

/**
 * Resolves the canonical site base URL from NEXT_PUBLIC_SITE_URL when valid,
 * falling back to http://localhost:3000 without inventing an unverified domain.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall through safely to localhost
    }
  }
  return 'http://localhost:3000';
}

export interface PageMetadataInput {
  title: string;
  description: string;
  path: (typeof PUBLIC_ROUTES)[number];
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
}: PageMetadataInput): Metadata {
  const baseUrl = getSiteUrl();
  const canonicalUrl = path === '/' ? `${baseUrl}/` : `${baseUrl}${path}`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BUSINESS_INFO.name,
      type: 'website',
      locale: 'en_AE',
      alternateLocale: ['ar_AE'],
      images: [
        {
          url: `${baseUrl}/images/hero/hero-mirror.jpg`,
          alt: 'Mirror Zone — Custom-made mirrors in Dragon Mart 1, Dubai',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/images/hero/hero-mirror.jpg`],
    },
  };
}

/**
 * Builds schema.org LocalBusiness JSON-LD using VERIFIED Mirror Zone information ONLY.
 * Strictly omits unverified opening hours, ratings, reviews, coordinates, or priceRange.
 */
export function buildLocalBusinessJsonLd() {
  const baseUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeGoodsStore',
    name: BUSINESS_INFO.name,
    description:
      'Custom-made decorative, wavy, round, oval, LED, backlit, window-style, framed, frameless, bathroom, salon, and commercial mirrors in Dragon Mart 1, Dubai, UAE.',
    url: `${baseUrl}/`,
    telephone: '+971528478251',
    image: `${baseUrl}/images/hero/hero-mirror.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shop No. FAD06, Dragon Mart 1, Near FB Gate',
      addressLocality: 'Dubai',
      addressCountry: 'AE',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+971528478251',
      name: BUSINESS_INFO.contactPerson,
    },
  };
}

/**
 * Escapes `<` so embedded JSON-LD cannot prematurely terminate its `<script>` tag.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
