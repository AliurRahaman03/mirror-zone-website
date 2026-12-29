import { z } from 'zod';
import {
  CUSTOMER_TYPES,
  ENQUIRY_TYPES,
  INSTALLATION_OPTIONS,
  INTENDED_USES,
  MEASUREMENT_UNITS,
  MIRROR_CATEGORIES,
} from '@/lib/constants/options';
import { sanitizeMultilineText, sanitizeText } from '@/lib/security/sanitize';

const emailSchema = z.preprocess(
  (value) => {
    if (value === null || value === undefined) return null;
    if (typeof value !== 'string') return value;
    const trimmed = sanitizeText(value, 254);
    return trimmed === '' ? null : trimmed.toLowerCase();
  },
  z.string().max(254).email('Please enter a valid email address.').nullable().optional(),
);

const cleanSingleLine = (maxLength: number) => (value: unknown) =>
  typeof value === 'string' ? sanitizeText(value, maxLength) : value;

const cleanMultiLine = (maxLength: number) => (value: unknown) =>
  typeof value === 'string' ? sanitizeMultilineText(value, maxLength) : value;

const optionalUuidSchema = z.preprocess((value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  return value;
}, z.string().uuid('Invalid product reference.').nullable().optional());

const phoneSchema = z.preprocess(
  cleanSingleLine(25),
  z
    .string()
    .min(7, 'Please enter a valid mobile number.')
    .max(25, 'Mobile number is too long.')
    .regex(/^[+\d\s\-()]+$/, 'Please enter a valid mobile number.')
    .refine((value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15;
    }, 'Please enter a valid mobile number.'),
);

function hasAtMostThreeDecimalPlaces(value: number): boolean {
  const text = value.toString();
  if (text.includes('e') || text.includes('E')) {
    return false;
  }
  const dotIndex = text.indexOf('.');
  if (dotIndex === -1) {
    return true;
  }
  return text.length - dotIndex - 1 <= 3;
}

const dimensionSchema = z
  .number()
  .finite('Dimension must be a valid number.')
  .min(0.001, 'Dimension must be at least 0.001.')
  .max(10000, 'Dimension exceeds the supported input limit.')
  .refine(hasAtMostThreeDecimalPlaces, 'Dimension supports up to 3 decimal places.');

const quoteEnquirySchema = z
  .object({
    source: z.literal('quote'),
    fullName: z.preprocess(
      cleanSingleLine(120),
      z.string().min(2, 'Full name is required.').max(120),
    ),
    mobile: phoneSchema,
    email: emailSchema,
    customerType: z.enum(CUSTOMER_TYPES as [string, ...string[]]),
    enquiryType: z.enum(ENQUIRY_TYPES as [string, ...string[]]).optional(),
    productId: optionalUuidSchema,
    mirrorCategory: z
      .enum(MIRROR_CATEGORIES as [string, ...string[]])
      .nullable()
      .optional(),
    shape: z.string().trim().max(80).nullable().optional(),
    sizeMode: z.enum(['standard', 'custom', 'unsure']),
    selectedStandardSize: z.string().trim().max(60).nullable().optional(),
    customWidth: dimensionSchema.nullable().optional(),
    customHeight: dimensionSchema.nullable().optional(),
    measurementUnit: z
      .enum(MEASUREMENT_UNITS as [string, ...string[]])
      .nullable()
      .optional(),
    colour: z.string().trim().max(60).nullable().optional(),
    quantity: z
      .number()
      .int('Quantity must be a whole number.')
      .min(1, 'Quantity must be at least 1.')
      .max(10000, 'Quantity exceeds the supported limit.'),
    intendedUse: z
      .enum(INTENDED_USES as [string, ...string[]])
      .nullable()
      .optional(),
    installationRequired: z
      .enum(INSTALLATION_OPTIONS as [string, ...string[]])
      .nullable()
      .optional(),
    additionalRequirements: z.preprocess(
      cleanMultiLine(2000),
      z.string().max(2000).nullable().optional(),
    ),
    website: z.string().max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.sizeMode === 'standard') {
      if (!data.selectedStandardSize || data.selectedStandardSize.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['selectedStandardSize'],
          message: 'Please select a standard catalogue size.',
        });
      }
    }

    if (data.sizeMode === 'custom') {
      if (data.customWidth == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customWidth'],
          message: 'Custom width is required.',
        });
      }
      if (data.customHeight == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['customHeight'],
          message: 'Custom height is required.',
        });
      }
      if (!data.measurementUnit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['measurementUnit'],
          message: 'Please select a measurement unit (cm, mm, or in).',
        });
      }
    }
  });

const contactEnquirySchema = z.object({
  source: z.literal('contact'),
  fullName: z.preprocess(
    cleanSingleLine(120),
    z.string().min(2, 'Full name is required.').max(120),
  ),
  mobile: phoneSchema,
  email: emailSchema,
  enquiryType: z.enum(ENQUIRY_TYPES as [string, ...string[]]),
  message: z.preprocess(
    cleanMultiLine(2000),
    z.string().min(3, 'Please enter your message.').max(2000),
  ),
  website: z.string().max(200).optional(),
});

export const enquirySchema = z.discriminatedUnion('source', [
  quoteEnquirySchema,
  contactEnquirySchema,
]);

export type ValidatedEnquiryInput = z.infer<typeof enquirySchema>;

export function extractFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
