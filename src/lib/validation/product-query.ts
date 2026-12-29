import { z } from 'zod';
import { PRODUCT_SORT_OPTIONS } from '@/lib/constants/options';

export const productQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  shape: z.string().trim().max(80).optional(),
  frameType: z.string().trim().max(80).optional(),
  mirrorType: z.string().trim().max(80).optional(),
  customizable: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  sort: z
    .enum(PRODUCT_SORT_OPTIONS as [string, ...string[]])
    .optional()
    .default('featured'),
});

export const productSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9-]+$/, 'Invalid product slug format.');
