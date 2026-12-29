import type { ProductRow } from '@/types/database';
import type { PublicProduct } from '@/types/product';

/**
 * Projects a database product row into the public API/UI shape.
 * Deliberately excludes internal supplier_reference and audit timestamps.
 */
export function toPublicProduct(row: ProductRow): PublicProduct {
  return {
    id: row.id,
    name: row.name,
    nameAr: row.name_ar,
    slug: row.slug,
    category: row.category,
    categoryAr: row.category_ar,
    shape: row.shape,
    mirrorType: row.mirror_type,
    frameType: row.frame_type,
    description: row.description,
    descriptionAr: row.description_ar,
    imageUrl: row.image_url,
    availableSizes: Array.isArray(row.available_sizes) ? row.available_sizes : [],
    availableSizesUnit: row.available_sizes_unit,
    availableColours: Array.isArray(row.available_colours) ? row.available_colours : [],
    customSizeAvailable: row.custom_size_available,
    sortOrder: row.sort_order,
  };
}
