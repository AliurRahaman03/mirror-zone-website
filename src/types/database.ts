import type {
  CustomerType,
  EnquiryStatus,
  EnquiryType,
  InstallationRequired,
  IntendedUse,
} from '@/types/enquiry';
import type { MeasurementUnit } from '@/types/product';

export interface ProductRow {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string;
  supplier_reference: string;
  category: string;
  category_ar: string | null;
  shape: string;
  mirror_type: string | null;
  frame_type: string | null;
  description: string;
  description_ar: string | null;
  image_url: string | null;
  available_sizes: string[];
  available_sizes_unit: MeasurementUnit | null;
  available_colours: string[];
  custom_size_available: boolean;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EnquiryInsertRow {
  enquiry_reference: string;
  full_name: string;
  mobile: string;
  email: string | null;
  customer_type: CustomerType | null;
  enquiry_type: EnquiryType;
  product_id: string | null;
  product_name_snapshot: string | null;
  supplier_reference_snapshot: string | null;
  selected_standard_size: string | null;
  custom_width: number | null;
  custom_height: number | null;
  measurement_unit: MeasurementUnit | null;
  shape: string | null;
  colour: string | null;
  quantity: number;
  intended_use: IntendedUse | null;
  installation_required: InstallationRequired | null;
  additional_requirements: string | null;
  reference_image_url: string | null;
  status: EnquiryStatus;
}

export interface EnquiryAttachmentInsertRow {
  enquiry_id: string;
  file_path: string;
  file_name: string;
  file_type: 'image/jpeg' | 'image/png' | 'image/webp';
  file_size: number;
}
