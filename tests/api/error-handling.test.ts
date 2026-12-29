import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { resetRateLimitStoreForTests } from '@/lib/security/rate-limit';

const mockInsertEnquiry = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  getSupabasePublicClient: vi.fn(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return null;
    }
    return {
      from: () => ({
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: null, error: null }),
            }),
          }),
        }),
      }),
    };
  }),
  getSupabaseAdminClient: vi.fn(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return null;
    }
    return {
      from: () => ({
        insert: () => ({
          select: () => ({
            single: () => mockInsertEnquiry(),
          }),
        }),
      }),
    };
  }),
}));

describe('API error handling contract', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    resetRateLimitStoreForTests();
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-key';
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    vi.unstubAllEnvs();
  });

  it('returns 400 VALIDATION_ERROR for malformed JSON body on POST /api/enquiries', async () => {
    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.1.0.1' },
      body: '{invalid-json',
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });
  });

  it('returns 400 VALIDATION_ERROR for missing or malformed multipart payload', async () => {
    const { POST } = await import('@/app/api/enquiries/route');

    const missingPayload = new FormData();
    const res1 = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.1.0.2' },
        body: missingPayload,
      }),
    );
    expect(res1.status).toBe(400);
    expect(await res1.json()).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });

    const badJsonPayload = new FormData();
    badJsonPayload.set('payload', 'not-json');
    const res2 = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.1.0.3' },
        body: badJsonPayload,
      }),
    );
    expect(res2.status).toBe(400);
    expect(await res2.json()).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });
  });

  it('returns 500 INTERNAL_ERROR without leaking DB error details on enquiry insert failure', async () => {
    mockInsertEnquiry.mockResolvedValue({
      data: null,
      error: { code: '42P01', message: 'secret schema internals' },
    });

    const { POST } = await import('@/app/api/enquiries/route');
    const res = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.1.0.4' },
        body: JSON.stringify({
          source: 'contact',
          fullName: 'Test User',
          mobile: '+971501234567',
          enquiryType: 'Other',
          message: 'Enquiry text',
        }),
      }),
    );
    const body = await res.json();
    expect(res.status).toBe(500);
    expect(body).toMatchObject({ ok: false, code: 'INTERNAL_ERROR' });
    expect(JSON.stringify(body)).not.toContain('secret schema internals');
  });

  it('returns 404 INVALID_PRODUCT for unsafe slug characters on GET /api/products/[slug]', async () => {
    const { GET } = await import('@/app/api/products/[slug]/route');
    const res = await GET(new NextRequest('http://localhost/api/products/BAD_SLUG!'), {
      params: Promise.resolve({ slug: 'BAD_SLUG!' }),
    });
    expect(res.status).toBe(404);
    expect(await res.json()).toMatchObject({ ok: false, code: 'INVALID_PRODUCT' });
  });

  it('does not leak env variable names in 503 messages when NODE_ENV is production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    const { POST } = await import('@/app/api/enquiries/route');
    const res = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.1.0.5' },
        body: JSON.stringify({
          source: 'contact',
          fullName: 'Test User',
          mobile: '+971501234567',
          enquiryType: 'Other',
          message: 'Hello',
        }),
      }),
    );
    const body = await res.json();
    expect(res.status).toBe(503);
    expect(body.code).toBe('BACKEND_NOT_CONFIGURED');
    expect(body.message).not.toContain('SUPABASE_SERVICE_ROLE_KEY');
  });
});
