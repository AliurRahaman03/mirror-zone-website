import { describe, expect, it } from 'vitest';
import { buildQuoteHref } from '@/lib/quote-link';

describe('buildQuoteHref', () => {
  it('carries product slug, productId, productName, size, colour, and quantity without exposing supplier_reference', () => {
    const href = buildQuoteHref({
      product: {
        id: '11111111-1111-4111-8111-111111111111',
        slug: 'square-mirror-collection',
        name: 'Square Mirror Collection',
      },
      selectedSize: '60 × 60',
      selectedColour: 'Gold',
      quantity: 2,
    });

    expect(href.startsWith('/quote?')).toBe(true);
    const params = new URLSearchParams(href.split('?')[1]);
    expect(params.get('product')).toBe('square-mirror-collection');
    expect(params.get('productId')).toBe('11111111-1111-4111-8111-111111111111');
    expect(params.get('productName')).toBe('Square Mirror Collection');
    expect(params.get('size')).toBe('60 × 60');
    expect(params.get('colour')).toBe('Gold');
    expect(params.get('qty')).toBe('2');
    expect(params.has('supplierReference')).toBe(false);
    expect(params.has('supplier_reference')).toBe(false);
    expect(href).not.toMatch(/\b(price|aed|usd|cost)\b/i);
  });

  it('omits empty optional parameters cleanly', () => {
    const href = buildQuoteHref({
      product: {
        id: '00000000-0000-4000-8000-000000000000',
        slug: 'led-mirror',
        name: 'LED Mirror',
      },
      selectedSize: '',
      selectedColour: null,
    });

    const params = new URLSearchParams(href.split('?')[1]);
    expect(params.get('product')).toBe('led-mirror');
    expect(params.has('size')).toBe(false);
    expect(params.has('colour')).toBe(false);
    expect(params.has('qty')).toBe(false);
  });
});
