import type { MeasurementUnit, MirrorCategory } from '@/types/product';

export type { MeasurementUnit };

export type SizeMode = 'standard' | 'custom' | 'unsure';

export type CustomerType =
  | 'Individual'
  | 'Interior Designer'
  | 'Contractor'
  | 'Business / Wholesale'
  | 'Other';

export type EnquiryType =
  | 'Product Enquiry'
  | 'Custom Mirror'
  | 'Wholesale'
  | 'Installation'
  | 'Showroom Visit'
  | 'Other';

export type IntendedUse =
  | 'Home'
  | 'Bathroom / Washroom'
  | 'Salon'
  | 'Commercial'
  | 'Other';

export type InstallationRequired = 'Yes' | 'No' | 'Not Sure';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Quoted'
  | 'Completed'
  | 'Cancelled';

export interface CustomQuoteRequest {
  source: 'quote';
  fullName: string;
  mobile: string;
  email?: string | null;
  customerType: CustomerType;
  enquiryType?: EnquiryType;
  productId?: string | null;
  mirrorCategory?: MirrorCategory | null;
  shape?: string | null;
  sizeMode: SizeMode;
  selectedStandardSize?: string | null;
  customWidth?: number | null;
  customHeight?: number | null;
  measurementUnit?: MeasurementUnit | null;
  colour?: string | null;
  quantity: number;
  intendedUse?: IntendedUse | null;
  installationRequired?: InstallationRequired | null;
  additionalRequirements?: string | null;
  website?: string;
}

export interface ContactEnquiryRequest {
  source: 'contact';
  fullName: string;
  mobile: string;
  email?: string | null;
  enquiryType: EnquiryType;
  message: string;
  website?: string;
}

export type EnquirySubmissionPayload = CustomQuoteRequest | ContactEnquiryRequest;

export interface EnquirySuccessResponse {
  ok: true;
  enquiryReference: string;
  attachmentUploaded: boolean;
  message: string;
}

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_PRODUCT'
  | 'INVALID_ATTACHMENT'
  | 'RATE_LIMITED'
  | 'BACKEND_NOT_CONFIGURED'
  | 'STORAGE_NOT_CONFIGURED'
  | 'INTERNAL_ERROR';

export interface ApiErrorResponse {
  ok: false;
  code: ApiErrorCode;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface EnquiryAttachmentRecord {
  id: string;
  enquiryId: string;
  filePath: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}
