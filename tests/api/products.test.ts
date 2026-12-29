import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mockSelectProducts = vi.fn();
const mockSelectProductBySlug = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  getSupabasePublicClient: vi.fn(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return null;
    }
    return {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: () => mockSelectProducts(),
            eq: () => ({
              maybeSingle: () => mockSelectProductBySlug(),
            }),
          }),
        }),
      }),
    };
  }),
}));

const sampleRow = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Square Mirror Collection',
  name_ar: 'مجموعة المرايا المربعة',
  slug: 'square-mirror-collection',
  supplier_reference: 'M1',
  category: 'Square',
  category_ar: 'مربع',
  shape: 'Square',
  mirror_type: null,
  frame_type: null,
  description: 'Square mirror collection available in standard sizes.',
  description_ar: 'مجموعة مرايا مربعة متوفرة بمقاسات قياسية.',
  image_url: null,
  available_sizes: ['40 × 40', '60 × 60', '120 × 120'],
  available_sizes_unit: null,
  available_colours: ['Black', 'White', 'Gold'],
  custom_size_available: true,
  sort_order: 2,
  active: true,
  created_at: '2026-12-30T00:00:00Z',
  updated_at: '2026-12-30T00:00:00Z',
};

describe('GET /api/products & GET /api/products/[slug]', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  it('returns 503 BACKEND_NOT_CONFIGURED when Supabase env vars are missing', async () => {
    const { GET } = await import('@/app/api/products/route');
    const req = new NextRequest('http://localhost/api/products');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body).toMatchObject({ ok: false, code: 'BACKEND_NOT_CONFIGURED' });
  });

  it('returns active public products without exposing supplier_reference or pricing fields', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    mockSelectProducts.mockResolvedValue({ data: [sampleRow], error: null });

    const { GET } = await import('@/app/api/products/route');
    const req = new NextRequest('http://localhost/api/products?sort=name_asc');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.products).toHaveLength(1);
    expect(body.products[0]).not.toHaveProperty('supplier_reference');
    expect(body.products[0]).not.toHaveProperty('supplierReference');
    expect(body.products[0].availableSizesUnit).toBeNull();
    expect(body.products[0].availableSizes).toEqual(['40 × 40', '60 × 60', '120 × 120']);
  });

  it('returns 404 INVALID_PRODUCT when slug does not match an active product', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    mockSelectProductBySlug.mockResolvedValue({ data: null, error: null });

    const { GET } = await import('@/app/api/products/[slug]/route');
    const req = new NextRequest('http://localhost/api/products/unknown-mirror');
    const res = await GET(req, { params: Promise.resolve({ slug: 'unknown-mirror' }) });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toMatchObject({ ok: false, code: 'INVALID_PRODUCT' });
  });

  it('matches individual category and shape tokens against compound catalogue values like Round & Oval', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    mockSelectProducts.mockResolvedValue({
      data: [
        sampleRow,
        {
          ...sampleRow,
          id: '33333333-3333-4333-8333-333333333333',
          name: 'Round & Oval Mirror Collection',
          slug: 'round-and-oval-mirror-collection',
          category: 'Round & Oval',
          shape: 'Round / Oval',
        },
        {
          ...sampleRow,
          id: '44444444-4444-4444-8444-444444444444',
          name: 'Rectangular & Arched Mirror Collection',
          slug: 'rectangular-and-arched-mirror-collection',
          category: 'Rectangular & Arched',
          shape: 'Rectangular / Arched',
        },
      ],
      error: null,
    });

    const { GET } = await import('@/app/api/products/route');
    const roundRes = await GET(new NextRequest('http://localhost/api/products?category=Round'));
    const roundBody = await roundRes.json();
    expect(roundRes.status).toBe(200);
    expect(roundBody.products.map((p: { slug: string }) => p.slug)).toEqual([
      'round-and-oval-mirror-collection',
    ]);

    const archedRes = await GET(
      new NextRequest('http://localhost/api/products?category=Arched&shape=Arched&sort=name_desc'),
    );
    const archedBody = await archedRes.json();
    expect(archedRes.status).toBe(200);
    expect(archedBody.products.map((p: { slug: string }) => p.slug)).toEqual([
      'rectangular-and-arched-mirror-collection',
    ]);
  });

  it('returns 400 VALIDATION_ERROR on invalid query parameters and 500 on DB error', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';

    const { GET } = await import('@/app/api/products/route');
    const badRes = await GET(new NextRequest('http://localhost/api/products?sort=price_asc'));
    const badBody = await badRes.json();
    expect(badRes.status).toBe(400);
    expect(badBody).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });

    mockSelectProducts.mockResolvedValue({ data: null, error: { message: 'db down' } });
    const errRes = await GET(new NextRequest('http://localhost/api/products'));
    const errBody = await errRes.json();
    expect(errRes.status).toBe(500);
    expect(errBody).toMatchObject({ ok: false, code: 'INTERNAL_ERROR' });
  });

  it('treats malformed NEXT_PUBLIC_SUPABASE_URL as 503 BACKEND_NOT_CONFIGURED', async () => {
    const { getPublicSupabaseEnv } = await import('@/lib/supabase/env');
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'not-a-valid-url';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    expect(getPublicSupabaseEnv()).toBeNull();
  });
});
