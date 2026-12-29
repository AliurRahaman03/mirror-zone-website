import { NextRequest, NextResponse } from 'next/server';
import { toPublicProduct } from '@/lib/mappers/product';
import { getSupabasePublicClient } from '@/lib/supabase/server';
import { productSlugSchema } from '@/lib/validation/product-query';
import type { ProductRow } from '@/types/database';
import type { ApiErrorResponse } from '@/types/enquiry';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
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

  const { slug } = await context.params;
  const parsedSlug = productSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'INVALID_PRODUCT',
      message: 'Product not found.',
    };
    return NextResponse.json(body, { status: 404 });
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      'id, name, name_ar, slug, category, category_ar, shape, mirror_type, frame_type, description, description_ar, image_url, available_sizes, available_sizes_unit, available_colours, custom_size_available, sort_order, active, created_at, updated_at',
    )
    .eq('active', true)
    .eq('slug', parsedSlug.data)
    .maybeSingle();

  if (error) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'INTERNAL_ERROR',
      message: 'Unable to load product right now.',
    };
    return NextResponse.json(body, { status: 500 });
  }

  if (!data) {
    const body: ApiErrorResponse = {
      ok: false,
      code: 'INVALID_PRODUCT',
      message: 'Product not found.',
    };
    return NextResponse.json(body, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    product: toPublicProduct(data as ProductRow),
  });
}
