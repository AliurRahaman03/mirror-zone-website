-- ============================================================================
-- Mirror Emirates — Migration 0002: Constrained Anonymous INSERT RLS & Hardening
-- Aligns strictly with Section 15 security rules:
--   - Public SELECT on active products only (excluding supplier_reference)
--   - Anonymous INSERT allowed on enquiries & enquiry_attachments (constrained)
--   - Anonymous SELECT, UPDATE, and DELETE strictly blocked
-- ============================================================================

-- Harden trigger function search_path against hijacking
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Prevent dangling measurement_unit when custom_width / custom_height are NULL
ALTER TABLE public.enquiries
  DROP CONSTRAINT IF EXISTS chk_custom_dimensions_triplet;

ALTER TABLE public.enquiries
  ADD CONSTRAINT chk_custom_dimensions_triplet CHECK (
    (custom_width IS NULL AND custom_height IS NULL AND measurement_unit IS NULL)
    OR (custom_width IS NOT NULL AND custom_height IS NOT NULL AND measurement_unit IS NOT NULL)
  );

-- Explicit defense-in-depth revokes (keep SELECT, UPDATE, DELETE strictly blocked)
REVOKE ALL ON public.enquiries, public.enquiry_attachments FROM anon, authenticated;

-- Allow constrained anonymous INSERT on public.enquiries
-- (cannot forge statuses other than 'New' or invalid quantities)
GRANT INSERT ON public.enquiries TO anon;

DROP POLICY IF EXISTS "Anonymous can submit new enquiries" ON public.enquiries;
CREATE POLICY "Anonymous can submit new enquiries"
  ON public.enquiries
  FOR INSERT
  TO anon
  WITH CHECK (
    status = 'New'
    AND quantity >= 1
    AND quantity <= 10000
    AND char_length(btrim(full_name)) >= 2
    AND char_length(btrim(mobile)) >= 7
  );

-- Allow constrained anonymous INSERT on public.enquiry_attachments
-- (only JPEG/PNG/WebP within 5 MB size limit)
GRANT INSERT ON public.enquiry_attachments TO anon;

DROP POLICY IF EXISTS "Anonymous can attach validated enquiry images" ON public.enquiry_attachments;
CREATE POLICY "Anonymous can attach validated enquiry images"
  ON public.enquiry_attachments
  FOR INSERT
  TO anon
  WITH CHECK (
    file_type IN ('image/jpeg', 'image/png', 'image/webp')
    AND file_size > 0
    AND file_size <= 5242880
  );
