import { describe, expect, it } from 'vitest';
import { enquirySchema } from '@/lib/validation/enquiry';

describe('enquirySchema — custom quote validation', () => {
  it('preserves decimal custom width, height, and measurement unit verbatim without conversion', () => {
    const parsed = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Amina Hassan',
      mobile: '+971501234567',
      email: 'amina@example.com',
      customerType: 'Interior Designer',
      mirrorCategory: 'Arched',
      sizeMode: 'custom',
      customWidth: 120.5,
      customHeight: 80.25,
      measurementUnit: 'in',
      colour: 'Gold',
      quantity: 3,
      intendedUse: 'Home',
      installationRequired: 'Yes',
      additionalRequirements: 'Warm interior wall.',
      website: '',
    });

    expect(parsed.success).toBe(true);
    if (parsed.success && parsed.data.source === 'quote') {
      expect(parsed.data.customWidth).toBe(120.5);
      expect(parsed.data.customHeight).toBe(80.25);
      expect(parsed.data.measurementUnit).toBe('in');
      expect(parsed.data.quantity).toBe(3);
    }
  });

  it('rejects custom size mode when width, height, or unit is missing', () => {
    const missingUnit = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Amina Hassan',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: 100,
      customHeight: 60,
      quantity: 1,
    });
    expect(missingUnit.success).toBe(false);

    const missingHeight = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Amina Hassan',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: 100,
      measurementUnit: 'cm',
      quantity: 1,
    });
    expect(missingHeight.success).toBe(false);
  });

  it('rejects zero, negative, or out-of-range dimensions and non-integer quantity', () => {
    const negative = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: -10,
      customHeight: 80,
      measurementUnit: 'cm',
      quantity: 1,
    });
    expect(negative.success).toBe(false);

    const decimalQty = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'unsure',
      quantity: 1.5,
    });
    expect(decimalQty.success).toBe(false);

    const zeroQty = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'unsure',
      quantity: 0,
    });
    expect(zeroQty.success).toBe(false);
  });

  it('rejects dimensions below 0.001 or exceeding 3 decimal places to prevent silent DB rounding', () => {
    const tooSmall = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: 0.0001,
      customHeight: 80,
      measurementUnit: 'cm',
      quantity: 1,
    });
    expect(tooSmall.success).toBe(false);

    const tooPrecise = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: 120.5556,
      customHeight: 80,
      measurementUnit: 'in',
      quantity: 1,
    });
    expect(tooPrecise.success).toBe(false);

    const exactThreeDecimals = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Test User',
      mobile: '+971501234567',
      customerType: 'Individual',
      sizeMode: 'custom',
      customWidth: 120.125,
      customHeight: 80.5,
      measurementUnit: 'in',
      quantity: 1,
    });
    expect(exactThreeDecimals.success).toBe(true);
  });

  it('accepts standard catalogue size strings without requiring a measurement unit', () => {
    const parsed = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Tariq Ali',
      mobile: '+971521112233',
      customerType: 'Individual',
      sizeMode: 'standard',
      selectedStandardSize: '60 × 80',
      quantity: 2,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success && parsed.data.source === 'quote') {
      expect(parsed.data.selectedStandardSize).toBe('60 × 80');
      expect(parsed.data.measurementUnit ?? null).toBeNull();
    }
  });

  it('requires selectedStandardSize when sizeMode is standard', () => {
    const parsed = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Tariq Ali',
      mobile: '+971521112233',
      customerType: 'Individual',
      sizeMode: 'standard',
      quantity: 1,
    });
    expect(parsed.success).toBe(false);
  });
});

describe('enquirySchema — contact enquiry validation', () => {
  it('accepts a valid contact submission', () => {
    const parsed = enquirySchema.safeParse({
      source: 'contact',
      fullName: 'Nadia Omar',
      mobile: '+971559876543',
      email: 'nadia@example.com',
      enquiryType: 'Showroom Visit',
      message: 'I would like to visit Shop FAD06 to view wall mirrors.',
      website: '',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects contact submission with empty message or invalid enquiryType', () => {
    const parsed = enquirySchema.safeParse({
      source: 'contact',
      fullName: 'Nadia Omar',
      mobile: '+971559876543',
      enquiryType: 'Unknown',
      message: '   ',
    });

    expect(parsed.success).toBe(false);
  });

  it('rejects control-character-only names, punctuation-only mobile, and accepts whitespace-only optional email', () => {
    const controlChars = enquirySchema.safeParse({
      source: 'contact',
      fullName: '\u0000\u0000\u0000',
      mobile: '+971559876543',
      enquiryType: 'Other',
      message: 'Hello there',
    });
    expect(controlChars.success).toBe(false);

    const badPhone = enquirySchema.safeParse({
      source: 'contact',
      fullName: 'Nadia Omar',
      mobile: '-------',
      enquiryType: 'Other',
      message: 'Hello there',
    });
    expect(badPhone.success).toBe(false);

    const blankEmail = enquirySchema.safeParse({
      source: 'contact',
      fullName: 'Nadia Omar',
      mobile: '+971559876543',
      email: '   ',
      enquiryType: 'Other',
      message: 'Hello there',
    });
    expect(blankEmail.success).toBe(true);
  });

  it('normalizes empty string productId to null on quote submission', () => {
    const parsed = enquirySchema.safeParse({
      source: 'quote',
      fullName: 'Tariq Ali',
      mobile: '+971521112233',
      customerType: 'Individual',
      productId: '',
      sizeMode: 'unsure',
      quantity: 1,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success && parsed.data.source === 'quote') {
      expect(parsed.data.productId).toBeNull();
    }
  });
});
