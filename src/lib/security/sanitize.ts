const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;
const MULTILINE_CONTROL_CHARS_REGEX = /[\u0000-\u0009\u000B-\u001F\u007F]/g;

/**
 * Strips ASCII control characters, collapses repeated whitespace, trims, and caps length.
 */
export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(CONTROL_CHARS_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Strips unsafe control characters while preserving single newlines for free-text notes/messages.
 */
export function sanitizeMultilineText(value: string, maxLength: number): string {
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(MULTILINE_CONTROL_CHARS_REGEX, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

/**
 * Normalizes an optional email field to lowercase or null when blank.
 */
export function sanitizeOptionalEmail(value?: string | null): string | null {
  if (!value) {
    return null;
  }
  const cleaned = sanitizeText(value, 254).toLowerCase();
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Sanitizes a user-supplied filename for metadata storage only (never used in object paths).
 */
export function sanitizeFileName(fileName: string): string {
  const base = fileName.replace(/[/\\]/g, '').replace(CONTROL_CHARS_REGEX, '').trim();
  const safe = base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  return safe.length > 0 ? safe : 'reference-image';
}
