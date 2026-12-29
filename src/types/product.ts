export type MirrorCategory =
  | 'LED'
  | 'Wavy'
  | 'Round'
  | 'Oval'
  | 'Square'
  | 'Rectangular'
  | 'Arched'
  | 'Window'
  | 'Framed'
  | 'Frameless'
  | 'Decorative'
  | 'Bathroom'
  | 'Salon'
  | 'Other';

export type ProductSortOption = 'featured' | 'name_asc' | 'name_desc';

export type MeasurementUnit = 'cm' | 'mm' | 'in';

/**
 * Internal server-side product record matching the Supabase products table.
 * supplierReference is strictly internal and must not be used as a customer-facing name.
 */
export interface ProductRecord {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  supplierReference: string;
  category: string;
  categoryAr: string | null;
  shape: string;
  mirrorType: string | null;
  frameType: string | null;
  description: string;
  descriptionAr: string | null;
  imageUrl: string | null;
  availableSizes: string[];
  availableSizesUnit: MeasurementUnit | null;
  availableColours: string[];
  customSizeAvailable: boolean;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Public API and UI projection. Omits internal supplierReference and audit timestamps.
 */
export interface PublicProduct {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  category: string;
  categoryAr: string | null;
  shape: string;
  mirrorType: string | null;
  frameType: string | null;
  description: string;
  descriptionAr: string | null;
  imageUrl: string | null;
  availableSizes: string[];
  availableSizesUnit: MeasurementUnit | null;
  availableColours: string[];
  customSizeAvailable: boolean;
  sortOrder: number;
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  shape?: string;
  frameType?: string;
  mirrorType?: string;
  customizable?: boolean;
  sort?: ProductSortOption;
}
