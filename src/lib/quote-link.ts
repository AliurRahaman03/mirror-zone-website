import type { PublicProduct } from '@/types/product';

export interface QuoteLinkParams {
  product: Pick<PublicProduct, 'id' | 'slug' | 'name'>;
  selectedSize?: string | null;
  selectedColour?: string | null;
  quantity?: number | null;
}

/**
 * Builds the /quote URL carrying customer-facing product context.
 * Note: supplier_reference is intentionally NEVER placed in public URLs;
 * the server resolves and snapshots supplier_reference internally from productId.
 */
export function buildQuoteHref({
  product,
  selectedSize,
  selectedColour,
  quantity,
}: QuoteLinkParams): string {
  const params = new URLSearchParams();
  params.set('product', product.slug);
  params.set('productId', product.id);
  params.set('productName', product.name);

  if (selectedSize && selectedSize.trim().length > 0) {
    params.set('size', selectedSize.trim());
  }
  if (selectedColour && selectedColour.trim().length > 0) {
    params.set('colour', selectedColour.trim());
  }
  if (typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0) {
    params.set('qty', String(quantity));
  }

  return `/quote?${params.toString()}`;
}
