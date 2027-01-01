import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { resetRateLimitStoreForTests } from '@/lib/security/rate-limit';

const mockProductLookup = vi.fn();
const mockInsertEnquiry = vi.fn();
const mockInsertAttachment = vi.fn();
const mockUpdateEnquiry = vi.fn();
const mockDeleteEnquiry = vi.fn();
const mockStorageUpload = vi.fn();
const mockStorageRemove = vi.fn();

const VALID_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
]);

vi.mock('@/lib/supabase/server', () => ({
  getSupabaseAdminClient: vi.fn(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      return null;
    }
    return {
      from: (table: string) => {
        if (table === 'products') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: () => mockProductLookup(),
                }),
              }),
            }),
          };
        }
        if (table === 'enquiries') {
          return {
            insert: (row: unknown) => ({
              select: () => ({
                single: () => mockInsertEnquiry(row),
              }),
            }),
            update: (patch: unknown) => ({
              eq: () => mockUpdateEnquiry(patch),
            }),
            delete: () => ({
              eq: () => mockDeleteEnquiry(),
            }),
          };
        }
        if (table === 'enquiry_attachments') {
          return {
            insert: (row: unknown) => mockInsertAttachment(row),
          };
        }
        throw new Error(`Unexpected table: ${table}`);
      },
      storage: {
        from: () => ({
          upload: (...args: unknown[]) => mockStorageUpload(...args),
          remove: (...args: unknown[]) => mockStorageRemove(...args),
        }),
      },
    };
  }),
}));

describe('POST /api/enquiries', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    resetRateLimitStoreForTests();
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-secret';
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  });

  it('returns 503 BACKEND_NOT_CONFIGURED when Supabase admin env vars are missing', async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify({
        source: 'contact',
        fullName: 'Nadia Omar',
        mobile: '+971551234567',
        enquiryType: 'Other',
        message: 'Hello Mirror Emirates',
      }),
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(503);
    expect(body).toMatchObject({ ok: false, code: 'BACKEND_NOT_CONFIGURED' });
  });

  it('rejects forged or inactive productId with 400 INVALID_PRODUCT', async () => {
    mockProductLookup.mockResolvedValue({ data: null, error: null });

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify({
        source: 'quote',
        fullName: 'Amina Hassan',
        mobile: '+971501234567',
        customerType: 'Individual',
        productId: '99999999-9999-4999-8999-999999999999',
        sizeMode: 'custom',
        customWidth: 120.5,
        customHeight: 80.25,
        measurementUnit: 'in',
        quantity: 2,
      }),
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body).toMatchObject({ ok: false, code: 'INVALID_PRODUCT' });
    expect(mockInsertEnquiry).not.toHaveBeenCalled();
  });

  it('overwrites product_name_snapshot from DB and preserves verbatim custom dimensions + unit', async () => {
    mockProductLookup.mockResolvedValue({
      data: {
        id: '11111111-1111-4111-8111-111111111111',
        name: 'Square Mirror Collection',
        supplier_reference: 'M1',
      },
      error: null,
    });
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.3' },
      body: JSON.stringify({
        source: 'quote',
        fullName: 'Amina Hassan',
        mobile: '+971501234567',
        customerType: 'Interior Designer',
        productId: '11111111-1111-4111-8111-111111111111',
        sizeMode: 'custom',
        customWidth: 120.5,
        customHeight: 80.25,
        measurementUnit: 'in',
        colour: 'Gold',
        quantity: 3,
      }),
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.ok).toBe(true);
    expect(body.attachmentUploaded).toBe(false);
    expect(body.enquiryReference).toMatch(/^ME-\d{8}-[A-F0-9]{6}$/);

    const inserted = mockInsertEnquiry.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(inserted.product_name_snapshot).toBe('Square Mirror Collection');
    expect(inserted.supplier_reference_snapshot).toBe('M1');
    expect(inserted.custom_width).toBe(120.5);
    expect(inserted.custom_height).toBe(80.25);
    expect(inserted.measurement_unit).toBe('in');
    expect(inserted.status).toBe('New');
  });

  it('rejects spoofed multipart reference image before inserting enquiry', async () => {
    const formData = new FormData();
    formData.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Test User',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    const spoofed = new File(['<svg><script>alert(1)</script></svg>'], 'photo.jpg', {
      type: 'image/jpeg',
    });
    formData.set('referenceImage', spoofed);

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.4' },
      body: formData,
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body).toMatchObject({ ok: false, code: 'INVALID_ATTACHMENT' });
    expect(mockInsertEnquiry).not.toHaveBeenCalled();
  });

  it('rate-limits excessive requests from the same IP with 429 RATE_LIMITED', async () => {
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));

    const { POST } = await import('@/app/api/enquiries/route');
    let lastStatus = 0;
    let lastBody: Record<string, unknown> = {};

    for (let i = 0; i < 12; i += 1) {
      const req = new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.9' },
        body: JSON.stringify({
          source: 'contact',
          fullName: 'Spam Test',
          mobile: '+971501234567',
          enquiryType: 'Other',
          message: 'Ping',
        }),
      });
      const res = await POST(req);
      lastStatus = res.status;
      lastBody = await res.json();
    }

    expect(lastStatus).toBe(429);
    expect(lastBody).toMatchObject({ ok: false, code: 'RATE_LIMITED' });
  });

  it('rejects honeypot submissions honestly with 400 and does not insert', async () => {
    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.10' },
      body: JSON.stringify({
        source: 'contact',
        fullName: 'Bot User',
        mobile: '+971501234567',
        enquiryType: 'Other',
        message: 'Spam',
        website: 'https://spam.example',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    expect(mockInsertEnquiry).not.toHaveBeenCalled();
  });

  it('uploads valid PNG reference image and returns attachmentUploaded: true only after all writes succeed', async () => {
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));
    mockStorageUpload.mockResolvedValue({ error: null });
    mockInsertAttachment.mockResolvedValue({ error: null });
    mockUpdateEnquiry.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    formData.set('referenceImage', new File([VALID_PNG], 'ref.png', { type: 'image/png' }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.11' },
      body: formData,
    });
    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.ok).toBe(true);
    expect(body.attachmentUploaded).toBe(true);
    expect(mockStorageUpload).toHaveBeenCalledTimes(1);
    expect(mockInsertAttachment).toHaveBeenCalledTimes(1);
    expect(mockUpdateEnquiry).toHaveBeenCalledTimes(1);
  });

  it('cleans up uploaded storage object and enquiry row when attachment metadata insert fails', async () => {
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));
    mockStorageUpload.mockResolvedValue({ error: null });
    mockInsertAttachment.mockResolvedValue({ error: { message: 'meta write failed' } });
    mockStorageRemove.mockResolvedValue({ error: null });
    mockDeleteEnquiry.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    formData.set('referenceImage', new File([VALID_PNG], 'ref.png', { type: 'image/png' }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.12' },
      body: formData,
    });
    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toMatchObject({ ok: false, code: 'INTERNAL_ERROR' });
    expect(mockStorageRemove).toHaveBeenCalledTimes(1);
    expect(mockDeleteEnquiry).toHaveBeenCalledTimes(1);
  });

  it('returns 503 STORAGE_NOT_CONFIGURED and rolls back enquiry when storage bucket is missing', async () => {
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));
    mockStorageUpload.mockResolvedValue({ error: { message: 'Bucket not found' } });
    mockDeleteEnquiry.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    formData.set('referenceImage', new File([VALID_PNG], 'ref.png', { type: 'image/png' }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.13' },
      body: formData,
    });
    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body).toMatchObject({ ok: false, code: 'STORAGE_NOT_CONFIGURED' });
    expect(mockDeleteEnquiry).toHaveBeenCalledTimes(1);
  });

  it('cleans up uploaded storage object and enquiry row when enquiries.update fails', async () => {
    mockInsertEnquiry.mockImplementation(async (row: Record<string, unknown>) => ({
      data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
      error: null,
    }));
    mockStorageUpload.mockResolvedValue({ error: null });
    mockInsertAttachment.mockResolvedValue({ error: null });
    mockUpdateEnquiry.mockResolvedValue({ error: { message: 'update failed' } });
    mockStorageRemove.mockResolvedValue({ error: null });
    mockDeleteEnquiry.mockResolvedValue({ error: null });

    const formData = new FormData();
    formData.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    formData.set('referenceImage', new File([VALID_PNG], 'ref.png', { type: 'image/png' }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'x-forwarded-for': '10.0.0.14' },
      body: formData,
    });
    const res = await POST(req);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toMatchObject({ ok: false, code: 'INTERNAL_ERROR' });
    expect(mockStorageRemove).toHaveBeenCalledTimes(1);
    expect(mockDeleteEnquiry).toHaveBeenCalledTimes(1);
  });

  it('rejects mismatched standard size for selected product to prevent attaching assumed units', async () => {
    mockProductLookup.mockResolvedValue({
      data: {
        id: '11111111-1111-4111-8111-111111111111',
        name: 'LED Mirror',
        supplier_reference: 'M0',
        available_sizes: ['90 × 180'],
      },
      error: null,
    });

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.15' },
      body: JSON.stringify({
        source: 'quote',
        fullName: 'Amina Hassan',
        mobile: '+971501234567',
        customerType: 'Individual',
        productId: '11111111-1111-4111-8111-111111111111',
        sizeMode: 'standard',
        selectedStandardSize: '90 × 180 cm',
        quantity: 1,
      }),
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' });
    expect(mockInsertEnquiry).not.toHaveBeenCalled();
  });

  it('retries once on Postgres 23505 unique enquiry_reference collision and never logs PII', async () => {
    const logSpy = vi.spyOn(console, 'log');
    const errSpy = vi.spyOn(console, 'error');
    const warnSpy = vi.spyOn(console, 'warn');

    mockInsertEnquiry
      .mockResolvedValueOnce({ data: null, error: { code: '23505', message: 'duplicate key' } })
      .mockImplementationOnce(async (row: Record<string, unknown>) => ({
        data: { id: '22222222-2222-4222-8222-222222222222', enquiry_reference: row.enquiry_reference },
        error: null,
      }));

    const { POST } = await import('@/app/api/enquiries/route');
    const req = new NextRequest('http://localhost/api/enquiries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.16' },
      body: JSON.stringify({
        source: 'contact',
        fullName: 'Private Customer Name',
        mobile: '+971509998887',
        email: 'private@example.com',
        enquiryType: 'Wholesale',
        message: 'Sensitive project details here.',
      }),
    });

    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.ok).toBe(true);
    expect(mockInsertEnquiry).toHaveBeenCalledTimes(2);

    const allLogs = [
      ...logSpy.mock.calls,
      ...errSpy.mock.calls,
      ...warnSpy.mock.calls,
    ].join(' ');
    expect(allLogs).not.toContain('Private Customer Name');
    expect(allLogs).not.toContain('+971509998887');
    expect(allLogs).not.toContain('private@example.com');
    expect(allLogs).not.toContain('Sensitive project details here.');

    logSpy.mockRestore();
    errSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('rejects oversized upload and empty named file before calling insert', async () => {
    const { POST } = await import('@/app/api/enquiries/route');

    const emptyForm = new FormData();
    emptyForm.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    emptyForm.set('referenceImage', new File([], 'empty.png', { type: 'image/png' }));
    const emptyRes = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.17' },
        body: emptyForm,
      }),
    );
    expect(emptyRes.status).toBe(400);
    expect(await emptyRes.json()).toMatchObject({ ok: false, code: 'INVALID_ATTACHMENT' });
    expect(mockInsertEnquiry).not.toHaveBeenCalled();

    const oversized = new Uint8Array(5 * 1024 * 1024 + 10);
    const bigForm = new FormData();
    bigForm.set(
      'payload',
      JSON.stringify({
        source: 'quote',
        fullName: 'Salma Noor',
        mobile: '+971501234567',
        customerType: 'Individual',
        sizeMode: 'unsure',
        quantity: 1,
      }),
    );
    bigForm.set('referenceImage', new File([oversized], 'big.jpg', { type: 'image/jpeg' }));
    const bigRes = await POST(
      new NextRequest('http://localhost/api/enquiries', {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.18' },
        body: bigForm,
      }),
    );
    expect(bigRes.status).toBe(400);
    expect(await bigRes.json()).toMatchObject({ ok: false, code: 'INVALID_ATTACHMENT' });
    expect(mockInsertEnquiry).not.toHaveBeenCalled();
  });
});
