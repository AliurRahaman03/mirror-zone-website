import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, extractClientKey } from '@/lib/security/rate-limit';
import { generateEnquiryReference } from '@/lib/security/reference';
import {
  sanitizeFileName,
  sanitizeMultilineText,
  sanitizeOptionalEmail,
  sanitizeText,
} from '@/lib/security/sanitize';
import { getSupabaseAdminClient } from '@/lib/supabase/server';
import { enquirySchema, extractFieldErrors } from '@/lib/validation/enquiry';
import {
  MAX_REFERENCE_IMAGE_BYTES,
  validateReferenceImageFile,
  type AllowedImageExt,
  type AllowedImageMime,
} from '@/lib/validation/upload';
import type { EnquiryAttachmentInsertRow, EnquiryInsertRow } from '@/types/database';
import type {
  ApiErrorResponse,
  CustomerType,
  EnquirySuccessResponse,
  EnquiryType,
  InstallationRequired,
  IntendedUse,
  MeasurementUnit,
} from '@/types/enquiry';

const STORAGE_BUCKET = 'enquiry-references';

interface ValidatedUpload {
  bytes: Uint8Array;
  originalName: string;
  mimeType: AllowedImageMime;
  extension: AllowedImageExt;
}

function errorResponse(body: ApiErrorResponse, status: number, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, { status, headers: extraHeaders });
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return errorResponse(
      {
        ok: false,
        code: 'BACKEND_NOT_CONFIGURED',
        message:
          process.env.NODE_ENV === 'production'
            ? 'Enquiry service is temporarily unavailable. Please contact Mirror Emirates on WhatsApp.'
            : 'Enquiry backend is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      },
      503,
    );
  }

  const clientKey = extractClientKey(request.headers);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    return errorResponse(
      {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many enquiries submitted. Please try again shortly or message us on WhatsApp.',
      },
      429,
      { 'Retry-After': String(rate.retryAfterSeconds) },
    );
  }

  let rawPayload: unknown;
  let pendingFile: File | null = null;
  const contentType = request.headers.get('content-type') ?? '';

  try {
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const payloadEntry = formData.get('payload');
      if (typeof payloadEntry !== 'string') {
        return errorResponse(
          {
            ok: false,
            code: 'VALIDATION_ERROR',
            message: 'Missing enquiry payload.',
          },
          400,
        );
      }
      rawPayload = JSON.parse(payloadEntry);

      const fileEntry = formData.get('referenceImage');
      if (fileEntry instanceof File && (fileEntry.size > 0 || fileEntry.name.length > 0)) {
        pendingFile = fileEntry;
      }
    } else {
      rawPayload = await request.json();
    }
  } catch {
    return errorResponse(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Invalid request body format.',
      },
      400,
    );
  }

  const parsed = enquirySchema.safeParse(rawPayload);
  if (!parsed.success) {
    return errorResponse(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Please review the highlighted enquiry fields.',
        fieldErrors: extractFieldErrors(parsed.error),
      },
      400,
    );
  }

  const input = parsed.data;

  // Reject spam honeypot submissions honestly without creating fake success responses.
  if (input.website && input.website.trim().length > 0) {
    return errorResponse(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Submission could not be accepted.',
      },
      400,
    );
  }

  // Validate reference image size BEFORE buffering full bytes into memory.
  let validatedUpload: ValidatedUpload | null = null;
  if (pendingFile) {
    if (pendingFile.size === 0) {
      return errorResponse(
        {
          ok: false,
          code: 'INVALID_ATTACHMENT',
          message: 'Uploaded image file is empty.',
        },
        400,
      );
    }
    if (pendingFile.size > MAX_REFERENCE_IMAGE_BYTES) {
      return errorResponse(
        {
          ok: false,
          code: 'INVALID_ATTACHMENT',
          message: 'Reference image must be 5 MB or smaller.',
        },
        400,
      );
    }
    const buffer = new Uint8Array(await pendingFile.arrayBuffer());
    const fileCheck = validateReferenceImageFile({
      fileName: pendingFile.name,
      mimeType: pendingFile.type,
      bytes: buffer,
    });
    if (!fileCheck.ok) {
      return errorResponse(
        {
          ok: false,
          code: 'INVALID_ATTACHMENT',
          message: fileCheck.message,
        },
        400,
      );
    }
    validatedUpload = {
      bytes: buffer,
      originalName: sanitizeFileName(pendingFile.name),
      mimeType: fileCheck.mimeType,
      extension: fileCheck.extension,
    };
  }

  let verifiedProductId: string | null = null;
  let verifiedProductName: string | null = null;
  let verifiedSupplierRef: string | null = null;

  if (input.source === 'quote' && input.productId) {
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, name, supplier_reference, available_sizes')
      .eq('active', true)
      .eq('id', input.productId)
      .maybeSingle();

    if (productError) {
      return errorResponse(
        {
          ok: false,
          code: 'INTERNAL_ERROR',
          message: 'Unable to verify product selection right now.',
        },
        500,
      );
    }

    if (!product) {
      return errorResponse(
        {
          ok: false,
          code: 'INVALID_PRODUCT',
          message: 'Selected product is no longer available.',
        },
        400,
      );
    }

    // Prevent attaching assumed units or unlisted sizes under standard catalogue mode.
    if (input.sizeMode === 'standard' && input.selectedStandardSize) {
      const allowedSizes = Array.isArray(product.available_sizes)
        ? (product.available_sizes as string[])
        : null;
      if (allowedSizes && !allowedSizes.includes(input.selectedStandardSize)) {
        return errorResponse(
          {
            ok: false,
            code: 'VALIDATION_ERROR',
            message:
              'Selected size is not listed in the standard catalogue for this product. Use Custom Size instead.',
            fieldErrors: {
              selectedStandardSize:
                'Choose a listed standard size or switch to Custom Size.',
            },
          },
          400,
        );
      }
    }

    verifiedProductId = product.id as string;
    verifiedProductName = product.name as string;
    verifiedSupplierRef = product.supplier_reference as string;
  }

  const enquiryReference = generateEnquiryReference();

  const rowToInsert: EnquiryInsertRow =
    input.source === 'quote'
      ? {
          enquiry_reference: enquiryReference,
          full_name: sanitizeText(input.fullName, 120),
          mobile: sanitizeText(input.mobile, 25),
          email: sanitizeOptionalEmail(input.email),
          customer_type: input.customerType as CustomerType,
          enquiry_type: (input.enquiryType ?? 'Custom Mirror') as EnquiryType,
          product_id: verifiedProductId,
          product_name_snapshot: verifiedProductName,
          supplier_reference_snapshot: verifiedSupplierRef,
          selected_standard_size:
            input.sizeMode === 'standard' && input.selectedStandardSize
              ? sanitizeText(input.selectedStandardSize, 60)
              : null,
          custom_width: input.sizeMode === 'custom' ? (input.customWidth ?? null) : null,
          custom_height: input.sizeMode === 'custom' ? (input.customHeight ?? null) : null,
          measurement_unit:
            input.sizeMode === 'custom'
              ? ((input.measurementUnit ?? null) as MeasurementUnit | null)
              : null,
          shape: input.shape ? sanitizeText(input.shape, 80) : null,
          colour: input.colour ? sanitizeText(input.colour, 60) : null,
          quantity: input.quantity,
          intended_use: (input.intendedUse ?? null) as IntendedUse | null,
          installation_required:
            (input.installationRequired ?? null) as InstallationRequired | null,
          additional_requirements: input.additionalRequirements
            ? sanitizeMultilineText(input.additionalRequirements, 2000)
            : null,
          reference_image_url: null,
          status: 'New',
        }
      : {
          enquiry_reference: enquiryReference,
          full_name: sanitizeText(input.fullName, 120),
          mobile: sanitizeText(input.mobile, 25),
          email: sanitizeOptionalEmail(input.email),
          customer_type: null,
          enquiry_type: input.enquiryType as EnquiryType,
          product_id: null,
          product_name_snapshot: null,
          supplier_reference_snapshot: null,
          selected_standard_size: null,
          custom_width: null,
          custom_height: null,
          measurement_unit: null,
          shape: null,
          colour: null,
          quantity: 1,
          intended_use: null,
          installation_required: null,
          additional_requirements: sanitizeMultilineText(input.message, 2000),
          reference_image_url: null,
          status: 'New',
        };

  let created: { id: unknown; enquiry_reference: unknown } | null = null;
  let insertError: { code?: string; message?: string } | null = null;

  // Retry once on rare unique enquiry_reference collision (Postgres 23505).
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const attemptRow: EnquiryInsertRow =
      attempt === 0
        ? rowToInsert
        : { ...rowToInsert, enquiry_reference: generateEnquiryReference() };

    const result = await supabase
      .from('enquiries')
      .insert(attemptRow)
      .select('id, enquiry_reference')
      .single();

    created = result.data as { id: unknown; enquiry_reference: unknown } | null;
    insertError = result.error as { code?: string; message?: string } | null;

    if (!insertError || insertError.code !== '23505') {
      break;
    }
  }

  if (insertError || !created) {
    return errorResponse(
      {
        ok: false,
        code: 'INTERNAL_ERROR',
        message: 'Unable to save your enquiry right now. Please try again or contact us on WhatsApp.',
      },
      500,
    );
  }

  let attachmentUploaded = false;

  if (validatedUpload) {
    const enquiryId = created.id as string;
    const objectPath = `enquiries/${enquiryId}/${crypto.randomUUID()}.${validatedUpload.extension}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(objectPath, validatedUpload.bytes, {
        contentType: validatedUpload.mimeType,
        upsert: false,
      });

    if (uploadError) {
      await supabase.from('enquiries').delete().eq('id', enquiryId);
      const isBucketMissing = /bucket.*not found/i.test(uploadError.message);
      return errorResponse(
        {
          ok: false,
          code: isBucketMissing ? 'STORAGE_NOT_CONFIGURED' : 'INTERNAL_ERROR',
          message: isBucketMissing
            ? 'Reference image upload storage is not configured yet. Please submit without an image or configure the enquiry-references bucket.'
            : 'Unable to upload the reference image right now. Please try again.',
        },
        isBucketMissing ? 503 : 500,
      );
    }

    const attachmentRow: EnquiryAttachmentInsertRow = {
      enquiry_id: enquiryId,
      file_path: objectPath,
      file_name: validatedUpload.originalName,
      file_type: validatedUpload.mimeType,
      file_size: validatedUpload.bytes.byteLength,
    };

    const { error: metaError } = await supabase
      .from('enquiry_attachments')
      .insert(attachmentRow);

    if (metaError) {
      await supabase.storage.from(STORAGE_BUCKET).remove([objectPath]);
      await supabase.from('enquiries').delete().eq('id', enquiryId);
      return errorResponse(
        {
          ok: false,
          code: 'INTERNAL_ERROR',
          message:
            'Unable to save reference image details right now. Please try again or contact us on WhatsApp.',
        },
        500,
      );
    }

    const { error: updateError } = await supabase
      .from('enquiries')
      .update({ reference_image_url: objectPath })
      .eq('id', enquiryId);

    if (updateError) {
      await supabase.storage.from(STORAGE_BUCKET).remove([objectPath]);
      await supabase.from('enquiries').delete().eq('id', enquiryId);
      return errorResponse(
        {
          ok: false,
          code: 'INTERNAL_ERROR',
          message:
            'Unable to link the reference image to your enquiry right now. Please try again or contact us on WhatsApp.',
        },
        500,
      );
    }

    attachmentUploaded = true;
  }

  const responseBody: EnquirySuccessResponse = {
    ok: true,
    enquiryReference: created.enquiry_reference as string,
    attachmentUploaded,
    message: 'Your enquiry has been received by Mirror Emirates.',
  };

  return NextResponse.json(responseBody, { status: 201 });
}
