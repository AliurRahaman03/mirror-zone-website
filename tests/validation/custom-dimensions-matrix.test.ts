import { describe, expect, it } from 'vitest';
import { enquirySchema } from '@/lib/validation/enquiry';

const baseQuote = {
  source: 'quote' as const,
  fullName: 'Layla Mansoor',
  mobile: '+971521234567',
  customerType: 'Individual' as const,
  sizeMode: 'custom' as const,
  quantity: 2,
};

describe('custom dimension rules boundary matrix', () => {
  it.each([
    { unit: 'cm', width: 120.5, height: 80.25 },
    { unit: 'mm', width: 1205, height: 802.5 },
    { unit: 'in', width: 47.25, height: 31.125 },
    { unit: 'cm', width: 0.001, height: 10000 },
  ])('stores $width × $height $unit verbatim without conversion', ({ unit, width, height }) => {
    const parsed = enquirySchema.safeParse({
      ...baseQuote,
      customWidth: width,
      customHeight: height,
      measurementUnit: unit,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success && parsed.data.source === 'quote') {
      expect(parsed.data.customWidth).toBe(width);
      expect(parsed.data.customHeight).toBe(height);
      expect(parsed.data.measurementUnit).toBe(unit);
    }
  });

  it.each([
    { label: 'zero width', customWidth: 0, customHeight: 50, measurementUnit: 'cm' },
    { label: 'negative height', customWidth: 50, customHeight: -1, measurementUnit: 'mm' },
    { label: 'below 0.001', customWidth: 0.0005, customHeight: 50, measurementUnit: 'in' },
    { label: 'above 10000', customWidth: 10000.001, customHeight: 50, measurementUnit: 'cm' },
    { label: '4 decimal places', customWidth: 12.3456, customHeight: 50, measurementUnit: 'in' },
    { label: 'unsupported unit', customWidth: 50, customHeight: 80, measurementUnit: 'ft' },
    { label: 'NaN dimension', customWidth: Number.NaN, customHeight: 50, measurementUnit: 'cm' },
    { label: 'Infinity dimension', customWidth: Number.POSITIVE_INFINITY, customHeight: 50, measurementUnit: 'cm' },
  ])('rejects invalid custom dimension case: $label', ({ customWidth, customHeight, measurementUnit }) => {
    const parsed = enquirySchema.safeParse({
      ...baseQuote,
      customWidth,
      customHeight,
      measurementUnit,
    });
    expect(parsed.success).toBe(false);
  });
});
