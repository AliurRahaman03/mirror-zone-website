-- ============================================================================
-- Mirror Emirates — Initial Supabase PostgreSQL Schema
-- Quotation-driven business website (zero e-commerce or fee columns).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Auto-update updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- A. public.products
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text NULL,
  slug text NOT NULL UNIQUE,
  supplier_reference text NOT NULL UNIQUE,
  category text NOT NULL,
  category_ar text NULL,
  shape text NOT NULL,
  mirror_type text NULL,
  frame_type text NULL,
  description text NOT NULL,
  description_ar text NULL,
  image_url text NULL,
  available_sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
  available_sizes_unit text NULL CHECK (available_sizes_unit IN ('cm', 'mm', 'in')),
  available_colours jsonb NOT NULL DEFAULT '[]'::jsonb,
  custom_size_available boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 100,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_products_active_sort
  ON public.products (active, sort_order, name);

CREATE INDEX IF NOT EXISTS idx_products_category_active
  ON public.products (category)
  WHERE active = true;

-- ----------------------------------------------------------------------------
-- B. public.enquiries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_reference text NOT NULL UNIQUE,
  full_name text NOT NULL,
  mobile text NOT NULL,
  email text NULL,
  customer_type text NULL CHECK (
    customer_type IS NULL OR customer_type IN (
      'Individual',
      'Interior Designer',
      'Contractor',
      'Business / Wholesale',
      'Other'
    )
  ),
  enquiry_type text NOT NULL CHECK (
    enquiry_type IN (
      'Product Enquiry',
      'Custom Mirror',
      'Wholesale',
      'Installation',
      'Showroom Visit',
      'Other'
    )
  ),
  product_id uuid NULL REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_snapshot text NULL,
  supplier_reference_snapshot text NULL,
  selected_standard_size text NULL,
  custom_width numeric(10, 3) NULL CHECK (custom_width IS NULL OR (custom_width > 0 AND custom_width <= 10000)),
  custom_height numeric(10, 3) NULL CHECK (custom_height IS NULL OR (custom_height > 0 AND custom_height <= 10000)),
  measurement_unit text NULL CHECK (measurement_unit IS NULL OR measurement_unit IN ('cm', 'mm', 'in')),
  shape text NULL,
  colour text NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10000),
  intended_use text NULL CHECK (
    intended_use IS NULL OR intended_use IN (
      'Home',
      'Bathroom / Washroom',
      'Salon',
      'Commercial',
      'Other'
    )
  ),
  installation_required text NULL CHECK (
    installation_required IS NULL OR installation_required IN ('Yes', 'No', 'Not Sure')
  ),
  additional_requirements text NULL,
  reference_image_url text NULL,
  status text NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Contacted', 'In Progress', 'Quoted', 'Completed', 'Cancelled')
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_custom_dimensions_triplet CHECK (
    (custom_width IS NULL AND custom_height IS NULL)
    OR (custom_width IS NOT NULL AND custom_height IS NOT NULL AND measurement_unit IS NOT NULL)
  )
);

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created
  ON public.enquiries (status, created_at DESC);

-- ----------------------------------------------------------------------------
-- C. public.enquiry_attachments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiry_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('image/jpeg', 'image/png', 'image/webp')),
  file_size integer NOT NULL CHECK (file_size > 0 AND file_size <= 5242880),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiry_attachments_enquiry
  ON public.enquiry_attachments (enquiry_id);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiry_attachments ENABLE ROW LEVEL SECURITY;

-- Public catalogue read access ONLY for active products and public columns
-- (internal supplier_reference is intentionally excluded from column grants)
REVOKE SELECT ON public.products FROM anon, authenticated;
GRANT SELECT (
  id,
  name,
  name_ar,
  slug,
  category,
  category_ar,
  shape,
  mirror_type,
  frame_type,
  description,
  description_ar,
  image_url,
  available_sizes,
  available_sizes_unit,
  available_colours,
  custom_size_available,
  sort_order,
  active,
  created_at,
  updated_at
) ON public.products TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read active products" ON public.products;
CREATE POLICY "Public can read active products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (active = true);

-- enquiries & enquiry_attachments:
-- Explicit defense-in-depth revokes alongside RLS (no public policies).
-- All customer submissions enter exclusively through POST /api/enquiries
-- using server-side validation, spam protection, and the service-role client.
REVOKE ALL ON public.enquiries, public.enquiry_attachments FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- Private Storage bucket for optional customer reference images
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'enquiry-references',
  'enquiry-references',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
