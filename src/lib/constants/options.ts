import type {
  CustomerType,
  EnquiryStatus,
  EnquiryType,
  InstallationRequired,
  IntendedUse,
  MeasurementUnit,
} from '@/types/enquiry';
import type { MirrorCategory, ProductSortOption } from '@/types/product';

export const MIRROR_CATEGORIES: readonly MirrorCategory[] = [
  'LED',
  'Wavy',
  'Round',
  'Oval',
  'Square',
  'Rectangular',
  'Arched',
  'Window',
  'Framed',
  'Frameless',
  'Decorative',
  'Bathroom',
  'Salon',
  'Other',
];

export const MEASUREMENT_UNITS: readonly MeasurementUnit[] = ['cm', 'mm', 'in'];

export const CUSTOMER_TYPES: readonly CustomerType[] = [
  'Individual',
  'Interior Designer',
  'Contractor',
  'Business / Wholesale',
  'Other',
];

export const ENQUIRY_TYPES: readonly EnquiryType[] = [
  'Product Enquiry',
  'Custom Mirror',
  'Wholesale',
  'Installation',
  'Showroom Visit',
  'Other',
];

export const INTENDED_USES: readonly IntendedUse[] = [
  'Home',
  'Bathroom / Washroom',
  'Salon',
  'Commercial',
  'Other',
];

export const INSTALLATION_OPTIONS: readonly InstallationRequired[] = [
  'Yes',
  'No',
  'Not Sure',
];

export const ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Quoted',
  'Completed',
  'Cancelled',
];

export const PRODUCT_SORT_OPTIONS: readonly ProductSortOption[] = [
  'featured',
  'name_asc',
  'name_desc',
];
