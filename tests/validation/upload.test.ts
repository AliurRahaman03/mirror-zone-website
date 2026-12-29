import { describe, expect, it } from 'vitest';
import {
  MAX_REFERENCE_IMAGE_BYTES,
  validateReferenceImageFile,
} from '@/lib/validation/upload';

// Minimal valid magic byte headers
const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00,
]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);
const SVG_BYTES = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
const EXE_BYTES = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]);

describe('validateReferenceImageFile', () => {
  it('accepts valid JPEG, PNG, and WebP files with matching magic bytes', () => {
    expect(
      validateReferenceImageFile({
        fileName: 'wall.jpg',
        mimeType: 'image/jpeg',
        bytes: JPEG_BYTES,
      }),
    ).toMatchObject({ ok: true, extension: 'jpg', mimeType: 'image/jpeg' });

    expect(
      validateReferenceImageFile({
        fileName: 'mirror.png',
        mimeType: 'image/png',
        bytes: PNG_BYTES,
      }),
    ).toMatchObject({ ok: true, extension: 'png', mimeType: 'image/png' });

    expect(
      validateReferenceImageFile({
        fileName: 'salon.webp',
        mimeType: 'image/webp',
        bytes: WEBP_BYTES,
      }),
    ).toMatchObject({ ok: true, extension: 'webp', mimeType: 'image/webp' });
  });

  it('rejects a spoofed .jpg file containing SVG markup', () => {
    const result = validateReferenceImageFile({
      fileName: 'spoofed.jpg',
      mimeType: 'image/jpeg',
      bytes: SVG_BYTES,
    });
    expect(result.ok).toBe(false);
  });

  it('rejects a spoofed .png file containing EXE magic bytes', () => {
    const result = validateReferenceImageFile({
      fileName: 'payload.png',
      mimeType: 'image/png',
      bytes: EXE_BYTES,
    });
    expect(result.ok).toBe(false);
  });

  it('rejects disallowed extensions such as .svg and .pdf', () => {
    const svg = validateReferenceImageFile({
      fileName: 'vector.svg',
      mimeType: 'image/svg+xml',
      bytes: SVG_BYTES,
    });
    expect(svg.ok).toBe(false);
  });

  it('rejects files larger than MAX_REFERENCE_IMAGE_BYTES (5 MB)', () => {
    const oversized = new Uint8Array(MAX_REFERENCE_IMAGE_BYTES + 1);
    oversized.set(JPEG_BYTES, 0);

    const result = validateReferenceImageFile({
      fileName: 'huge.jpg',
      mimeType: 'image/jpeg',
      bytes: oversized,
    });
    expect(result.ok).toBe(false);
  });
});
