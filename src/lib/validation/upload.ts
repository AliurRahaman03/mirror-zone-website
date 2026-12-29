export const MAX_REFERENCE_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';
export type AllowedImageExt = 'jpg' | 'png' | 'webp';

export interface ValidateReferenceImageInput {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export type ValidateReferenceImageResult =
  | {
      ok: true;
      mimeType: AllowedImageMime;
      extension: AllowedImageExt;
    }
  | {
      ok: false;
      message: string;
    };

function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) {
    return '';
  }
  return fileName.slice(idx + 1).toLowerCase();
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPng(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function isWebp(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

/**
 * Validates reference image uploads using size limit, extension, declared MIME,
 * and binary magic-byte signatures to block spoofed files.
 */
export function validateReferenceImageFile(
  input: ValidateReferenceImageInput,
): ValidateReferenceImageResult {
  if (input.bytes.byteLength === 0) {
    return { ok: false, message: 'Uploaded image file is empty.' };
  }

  if (input.bytes.byteLength > MAX_REFERENCE_IMAGE_BYTES) {
    return { ok: false, message: 'Reference image must be 5 MB or smaller.' };
  }

  const ext = getExtension(input.fileName);
  const mime = input.mimeType.toLowerCase();

  if ((ext === 'jpg' || ext === 'jpeg') && mime === 'image/jpeg' && isJpeg(input.bytes)) {
    return { ok: true, mimeType: 'image/jpeg', extension: 'jpg' };
  }

  if (ext === 'png' && mime === 'image/png' && isPng(input.bytes)) {
    return { ok: true, mimeType: 'image/png', extension: 'png' };
  }

  if (ext === 'webp' && mime === 'image/webp' && isWebp(input.bytes)) {
    return { ok: true, mimeType: 'image/webp', extension: 'webp' };
  }

  return {
    ok: false,
    message: 'Only valid JPG, PNG, or WebP reference images are accepted.',
  };
}
