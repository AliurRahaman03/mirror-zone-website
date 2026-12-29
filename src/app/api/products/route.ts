import { NextRequest, NextResponse } from 'next/server';
import { toPublicProduct } from '@/lib/mappers/product';
import { getSupabasePublicClient } from '@/lib/supabase/server';
import { extractFieldErrors } from '@/lib/validation/enquiry';
import { productQuerySchema } from '@/lib/validation/product-query';
import type { ProductRow } from '@/types/database';
import type { ApiErrorResponse } from '@/types/enquiry';

function matchesFilter(value: string | null, filter?: string): boolean {
  if (!filter) {
    return true;
  }
  const normalizedFilter = filter.trim().toLowerCase();
  const normalizedValue = (value ?? '').trim().toLowerCase();
  if (normalizedValue === normalizedFilter) {
    return true;
  }
  const tokens = normalizedValue
    .split(/[&/,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return tokens.includes(normalizedFilter);
}

export async function GET(request: NextRequest) {
  const supabase = getSupabasePublicClient();
  if (!supabase) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'BACKEND_NOT_CONFIGURED',
      message:
        process.env.NODE_ENV === 'production'
          ? 'Product catalogue service is temporarily unavailable.'
          : 'Product catalogue backend is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    };
    return NextResponse.json(body, { status: 503 });
  }

  const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = productQuerySchema.safeParse(rawParams);
  if (!parsed.success) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid product filter parameters.',
      fieldErrors: extractFieldErrors(parsed.error),
    };
    return NextResponse.json(body, { status: 400 });
  }

  const { q, category, shape, frameType, mirrorType, customizable, sort } = parsed.data;

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, name, name_ar, slug, category, category_ar, shape, mirror_type, frame_type, description, description_ar, image_url, available_sizes, available_sizes_unit, available_colours, custom_size_available, sort_order, active, created_at, updated_at',
    )
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'INTERNAL_ERROR',
      message: 'Unable to load products right now.',
    };
    return NextResponse.json(body, { status: 500 });
  }

  const rows = (data ?? []) as ProductRow[];
  const searchLower = q?.toLowerCase();

  const filtered = rows
    .filter((row) => matchesFilter(row.category, category))
    .filter((row) => matchesFilter(row.shape, shape))
    .filter((row) => matchesFilter(row.frame_type, frameType))
    .filter((row) => matchesFilter(row.mirror_type, mirrorType))
    .filter((row) =>
      customizable === undefined ? true : row.custom_size_available === customizable,
    )
    .filter((row) => {
      if (!searchLower) {
        return true;
      }
      const haystack = [
        row.name,
        row.name_ar ?? '',
        row.category,
        row.category_ar ?? '',
        row.shape,
        row.mirror_type ?? '',
        row.description,
        row.description_ar ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(searchLower);
    });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'name_asc') {
      return a.name.localeCompare(b.name);
    }
    if (sort === 'name_desc') {
      return b.name.localeCompare(a.name);
    }
    return a.sort_order - b.sort_order || a.name.localeCompare(b.name);
  });

  return NextResponse.json({
    ok: true,
    products: sorted.map(toPublicProduct),
  });
}
