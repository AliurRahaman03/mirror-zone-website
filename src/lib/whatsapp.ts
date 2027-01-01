import { BUSINESS_INFO } from '@/lib/constants/business';
import { sanitizeText } from '@/lib/security/sanitize';
import type { MeasurementUnit } from '@/types/product';

export interface WhatsAppEnquiryContext {
  productName?: string | null;
  selectedStandardSize?: string | null;
  customWidth?: number | null;
  customHeight?: number | null;
  measurementUnit?: MeasurementUnit | null;
  colour?: string | null;
  quantity?: number | null;
  enquiryReference?: string | null;
  note?: string | null;
}

/**
 * Builds a contextual wa.me URL with prefilled quotation details.
 * Never includes pricing and never triggers automatically without user action.
 */
export function buildWhatsAppUrl(context: WhatsAppEnquiryContext = {}): string {
  const lines: string[] = ['Hello Mirror Emirates, I would like to request a quotation.'];

  if (context.enquiryReference) {
    lines.push(`Reference: ${sanitizeText(context.enquiryReference, 40)}`);
  }
  if (context.productName) {
    lines.push(`Product: ${sanitizeText(context.productName, 160)}`);
  }
  if (context.selectedStandardSize) {
    // Keep supplier standard sizes verbatim without inventing units.
    lines.push(`Standard size: ${sanitizeText(context.selectedStandardSize, 60)}`);
  }
  if (
    typeof context.customWidth === 'number' &&
    typeof context.customHeight === 'number' &&
    context.measurementUnit
  ) {
    lines.push(
      `Custom dimensions: ${context.customWidth} × ${context.customHeight} ${context.measurementUnit}`,
    );
  }
  if (context.colour) {
    lines.push(`Colour / finish: ${sanitizeText(context.colour, 60)}`);
  }
  if (typeof context.quantity === 'number' && Number.isInteger(context.quantity) && context.quantity > 0) {
    lines.push(`Quantity: ${context.quantity}`);
  }
  if (context.note) {
    lines.push(`Notes: ${sanitizeText(context.note, 300)}`);
  }

  return `${BUSINESS_INFO.whatsappBaseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
