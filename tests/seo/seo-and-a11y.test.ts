import { afterEach, describe, expect, it } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import {
  buildLocalBusinessJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from '@/lib/seo';

function hexToLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => {
    const channel = parseInt(clean.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * (rgb[0] ?? 0) + 0.7152 * (rgb[1] ?? 0) + 0.0722 * (rgb[2] ?? 0);
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = hexToLuminance(fg);
  const l2 = hexToLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('SEO metadata, sitemap, robots, and verified-only JSON-LD', () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  });

  it('builds verified-only LocalBusiness JSON-LD with zero pricing, hours, ratings, reviews, or coordinates', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://mirroremirates.example';
    const jsonLd = buildLocalBusinessJsonLd();

    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(jsonLd['@type']).toBe('HomeGoodsStore');
    expect(jsonLd.name).toBe('Mirror Emirates');
    expect(jsonLd.telephone).toBe('+971528478251');
    expect(jsonLd.address.streetAddress).toContain('FAD06');
    expect(jsonLd.address.streetAddress).toContain('Dragon Mart 1');
    expect(jsonLd.contactPoint.name).toBe('S.M MIKAT');

    // Strictly forbidden unverified schema properties
    const raw = JSON.stringify(jsonLd);
    expect(raw).not.toMatch(
      /priceRange|openingHours|aggregateRating|review|geo|latitude|longitude|offers|price|AED|USD/i,
    );
  });

  it('escapes HTML angle brackets inside serialized JSON-LD', () => {
    const serialized = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });

  it('builds unique canonical URLs and Open Graph tags per page', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://mirroremirates.example';
    const meta = buildPageMetadata({
      title: 'Custom Quote — Mirror Emirates',
      description: 'Request custom mirror dimensions in Dubai.',
      path: '/quote',
    });

    expect(meta.alternates?.canonical).toBe('https://mirroremirates.example/quote');
    expect(meta.openGraph?.url).toBe('https://mirroremirates.example/quote');
    expect(meta.openGraph?.siteName).toBe('Mirror Emirates');
  });

  it('sitemap includes only the 5 public routes (never /api or /admin)', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls).toHaveLength(5);
    expect(urls.some((u) => u.endsWith('/'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/collections'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/quote'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/showroom'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/contact'))).toBe(true);
    expect(urls.some((u) => /\/(api|admin|cart|checkout)\b/.test(u))).toBe(false);
  });

  it('robots.txt disallows /api/ and /admin/ and references sitemap.xml', () => {
    const config = robots();
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    expect(rules[0]?.disallow).toEqual(['/api/', '/admin/']);
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
  });
});

describe('WCAG AA contrast checks for primary Mirror Emirates colour pairings', () => {
  it('meets >= 4.5:1 contrast for primary text, headings, and buttons', () => {
    expect(contrastRatio('#292724', '#F8F6F1')).toBeGreaterThanOrEqual(4.5); // Charcoal on Soft Ivory
    expect(contrastRatio('#172B42', '#F8F6F1')).toBeGreaterThanOrEqual(4.5); // Deep Navy on Soft Ivory
    expect(contrastRatio('#172B42', '#E9DFD0')).toBeGreaterThanOrEqual(4.5); // Deep Navy on Warm Beige
    expect(contrastRatio('#292724', '#E9DFD0')).toBeGreaterThanOrEqual(4.5); // Charcoal on Warm Beige
    expect(contrastRatio('#FFFFFF', '#172B42')).toBeGreaterThanOrEqual(4.5); // White on Deep Navy
    expect(contrastRatio('#FFFFFF', '#243D59')).toBeGreaterThanOrEqual(4.5); // White on Navy Hover
    expect(contrastRatio('#172B42', '#FFFFFF')).toBeGreaterThanOrEqual(4.5); // Deep Navy on White
  });
});
