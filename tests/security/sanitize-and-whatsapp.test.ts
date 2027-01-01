import { describe, expect, it } from 'vitest';
import { sanitizeText, sanitizeOptionalEmail } from '@/lib/security/sanitize';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { BUSINESS_INFO } from '@/lib/constants/business';

describe('sanitize helpers', () => {
  it('strips control characters and collapses excessive whitespace', () => {
    expect(sanitizeText('  Mirror\u0000\u0007   Emirates\n\tDubai  ', 100)).toBe(
      'Mirror Emirates Dubai',
    );
  });

  it('caps output length cleanly', () => {
    expect(sanitizeText('a'.repeat(50), 10)).toBe('a'.repeat(10));
  });

  it('normalizes optional email to lowercase or null when blank', () => {
    expect(sanitizeOptionalEmail('   ')).toBeNull();
    expect(sanitizeOptionalEmail('  Test@Example.COM ')).toBe('test@example.com');
  });
});

describe('BUSINESS_INFO verified constants', () => {
  it('contains only verified Mirror Emirates contact details', () => {
    expect(BUSINESS_INFO.name).toBe('Mirror Emirates');
    expect(BUSINESS_INFO.contactPerson).toBe('S.M MIKAT');
    expect(BUSINESS_INFO.phoneDisplay).toBe('+971 52 847 8251');
    expect(BUSINESS_INFO.phoneHref).toBe('tel:+971528478251');
    expect(BUSINESS_INFO.whatsappBaseUrl).toBe('https://wa.me/971528478251');
    expect(BUSINESS_INFO.shopNumber).toBe('FAD06');
  });
});

describe('buildWhatsAppUrl', () => {
  it('builds a contextual product enquiry URL with verbatim custom dimensions and unit', () => {
    const url = buildWhatsAppUrl({
      productName: 'Square Mirror Collection',
      customWidth: 120.5,
      customHeight: 80.25,
      measurementUnit: 'in',
      colour: 'Gold',
      quantity: 3,
    });

    expect(url.startsWith('https://wa.me/971528478251?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('Square Mirror Collection');
    expect(decoded).toContain('120.5 × 80.25 in');
    expect(decoded).toContain('Gold');
    expect(decoded).toContain('3');
    // Strict no-pricing rule
    expect(decoded).not.toMatch(/\b(price|cost|aed|usd|dirham|estimate|calculator)\b|\$/i);
  });

  it('keeps unit-less supplier standard sizes without appending cm or in', () => {
    const url = buildWhatsAppUrl({
      productName: 'Rectangular & Arched Mirror Collection',
      selectedStandardSize: '60 × 80',
      colour: 'Black',
      quantity: 1,
    });

    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('60 × 80');
    expect(decoded).not.toContain('60 × 80 cm');
    expect(decoded).not.toContain('60 × 80 in');
    expect(decoded).not.toContain('60 × 80 mm');
  });

  it('builds a default general enquiry message when no details are passed', () => {
    const url = buildWhatsAppUrl({});
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('Mirror Emirates');
    expect(decoded).not.toMatch(/\b(price|cost|aed|usd|estimate)\b|\$/i);
  });
});
