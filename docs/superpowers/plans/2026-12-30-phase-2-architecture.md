# Mirror Zone — Phase 2 Architecture & Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Define and scaffold the complete Next.js App Router, TypeScript, Tailwind CSS, bilingual (EN/AR), and Supabase architecture for the Mirror Zone quotation-driven website—with zero e-commerce or pricing structures.

**Architecture:** Modular Next.js App Router monolith deployed on Vercel with Supabase PostgreSQL for catalogue and enquiry persistence and a private Supabase Storage bucket for optional reference image uploads. Public pages render with centralized brand tokens, logical CSS properties for true EN/AR `ltr`/`rtl`, and strict separation between public catalogue types and server-only enquiry/service-role logic. Customer enquiries enter through `POST /api/enquiries` with Zod server validation, honeypot + rate limiting, verbatim dimension/unit storage, and confirmed database persistence before returning success.

**Tech Stack:** Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Zod (schema validation), `@supabase/supabase-js` + `@supabase/ssr`, Vitest (unit/contract testing), Vercel + Supabase. *(Runtime audited: Node.js `v26.15.1`, npm `12.2.3`; verify Next.js compatibility during Task 1 scaffolding.)*

**Spec:** [MASTER_PROMPT.md](../../../docs/MASTER_PROMPT.md) (Sections 4, 5, 9, 10, 12, 13, 15, 16, 17, 18, 21 Phase 2, 22, 23) and [PROJECT.md](../../../.planning/PROJECT.md)

## Global Constraints

- **Quotation-only business model:** Never implement shopping cart, checkout, online payments, or pricing anywhere (UI, TypeScript types, DB public columns, API responses, metadata, SEO, structured data, or WhatsApp messages).
- **Verified business identity only:** Mirror Zone · Contact: `S.M MIKAT` · Mobile/WhatsApp: `+971 52 847 8251` (`tel:+971528478251`, `https://wa.me/971528478251`) · Shop No. `FAD06` · Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates.
- **No invented data:** Never invent business history, customer reviews, ratings, certifications, guarantees, opening hours, coordinates, delivery promises, service coverage, product materials/thickness/warranties, or measurement units for existing M0–M3 supplier dimensions.
- **Supplier catalogue units rule:** `M0` (`90 × 180`), `M1` (`40 × 40`–`120 × 120`), `M2` (`40 × 40`–`120 × 120`), and `M3` (`50 × 70`–`70 × 90`) do NOT specify measurement units. Keep `supplier_reference` internal (never used as customer-facing product name) and do NOT label supplier sizes as `cm` or `in` until confirmed by the business.
- **Custom dimension fidelity:** Custom size entries accept positive decimal `width` and `height`, explicit unit (`cm`, `mm`, `in`), and positive integer `quantity`. Store original numeric values and unit separately; never silently convert.
- **Design tokens:** Deep Navy `#172B42`, Warm Beige `#E9DFD0`, Soft Ivory `#F8F6F1`, Antique Bronze `#A58C70`, Charcoal `#292724`, Warm Taupe `#D8D0C5`, Navy Hover `#243D59`, White `#FFFFFF`. Balance: 40% Ivory, 30% Beige, 23% Navy, 7% Bronze/supporting.
- **Typography:** Headings `Cormorant Garamond`, body/nav/buttons `Inter`, Arabic `Noto Sans Arabic` or `IBM Plex Sans Arabic`.
- **Routes required:** `/`, `/collections`, `/quote`, `/showroom`, `/contact` (plus optional future `/admin` reserved for v2).
- **API endpoints required:** `GET /api/products`, `GET /api/products/[slug]`, `POST /api/enquiries`.
- **Security:** `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only (`import 'server-only'`). Anonymous callers can submit enquiries but must never read, list, update, or delete enquiry records or storage attachments. Reference uploads accept only `JPG/JPEG`, `PNG`, `WebP` with server-side MIME, extension, magic-byte, and size checks.
- **Environment variables:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (documented in `.env.example`, never committed with real credentials).
- **Bilingual RTL/LTR:** Toggle `EN / AR`, set `<html lang="en|ar" dir="ltr|rtl">`, use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start/end`), persist selection across navigation and refresh, keep phone numbers and addresses LTR-readable via `dir="ltr"` spans where appropriate.
- **Backend truth rule:** Never display a submission success state before confirmed database persistence; preserve user input on error; show explicit configuration error if Supabase or Storage is unconfigured.

## Review Focus

1. **Silent unit contamination or conversion:** A customer enters `120.5` × `80.25` in `in` (or selects an M1 supplier size `60 × 60` with no unit); the API must persist `120.5`, `80.25`, and `'in'` verbatim without converting to `cm`, and must never attach `'cm'` or `'in'` to unit-less supplier sizes. → Pinned in Task 2 & Task 4 tests.
2. **Forged or inactive `product_id` / `supplier_reference` on enquiry submission:** A caller submits an enquiry referencing a non-existent, inactive, or tampered `product_id` or fake `product_name_snapshot`; `POST /api/enquiries` must verify the product server-side against Supabase (or reject with `400`/`404` when `product_id` is supplied and invalid) and overwrite `product_name_snapshot` from the DB record. → Pinned in Task 4 tests.
3. **Spoofed reference image upload (e.g., `.jpg` file containing HTML/SVG/EXE bytes or > 5 MB):** Server must reject based on magic bytes + MIME + extension + size limit, and if Supabase Storage is not configured, fail transparently with a clear configuration message rather than silently dropping the file or faking success. → Pinned in Task 4 tests.
4. **Public leak of private customer enquiries or internal `supplier_reference`:** Anonymous callers querying `GET /api/products` must never receive `supplier_reference` as the product name (or expose internal fields unnecessarily), and direct Supabase anon queries against `enquiries`, `enquiry_attachments`, or the private storage bucket must be denied by RLS. → Pinned in Task 3 & Task 4 tests.
5. **Missing Supabase environment variables in local/preview environments:** Calling `GET /api/products` or `POST /api/enquiries` without Supabase credentials must return a structured `503` JSON error with a clear diagnostic code (`BACKEND_NOT_CONFIGURED`) instead of crashing or returning fake success data. → Pinned in Task 4 tests.

---

## 1. Complete Folder Tree

```text
mirror-zone/
├── .env.example                           # Env variable template (no secrets)
├── .gitignore                             # Ignore .env*, node_modules, .next, coverage
├── next.config.ts                         # Next.js config (images, security headers, strict mode)
├── tsconfig.json                          # Strict TypeScript + @/* path alias
├── package.json                           # Scripts (dev, build, start, lint, typecheck, test)
├── postcss.config.mjs                     # PostCSS config for Tailwind CSS
├── vitest.config.ts                       # Vitest config (Node + alias resolution)
├── public/
│   ├── images/
│   │   ├── hero/                          # Hero editorial mirror imagery
│   │   ├── categories/                    # Category card imagery (8 categories)
│   │   ├── products/                      # M0–M3 product imagery (supplier refs until final)
│   │   ├── spaces/                        # Mirrors for Every Space imagery
│   │   └── showroom/                      # Dragon Mart 1 showroom imagery
│   └── brand/                             # Mirror Zone logo / wordmark SVG & favicon assets
├── supabase/
│   ├── migrations/
│   │   └── 0001_initial_schema.sql        # products, enquiries, enquiry_attachments, RLS, triggers, storage policies
│   └── seed.sql                           # Idempotent M0–M3 product catalogue seed (no prices, no unconfirmed units)
├── src/
│   ├── app/
│   │   ├── layout.tsx                     # Root layout: fonts, LanguageProvider, Header, Footer, SkipLink
│   │   ├── globals.css                    # Tailwind v4 @theme tokens, logical CSS helpers, focus/reduced-motion rules
│   │   ├── not-found.tsx                  # Branded 404 page (EN/AR)
│   │   ├── sitemap.ts                     # Dynamic sitemap.xml for /, /collections, /quote, /showroom, /contact
│   │   ├── robots.ts                      # robots.txt (allow public routes, disallow /api/* and /admin/*)
│   │   ├── page.tsx                       # Route: / (Home — Hero + Sections A–H)
│   │   ├── collections/
│   │   │   └── page.tsx                   # Route: /collections (browse, search, filter, sort, handoff to /quote)
│   │   ├── quote/
│   │   │   └── page.tsx                   # Route: /quote (custom size, product prefill, upload, review summary)
│   │   ├── showroom/
│   │   │   └── page.tsx                   # Route: /showroom (FAD06, Dragon Mart 1, CTAs, map link/verified embed)
│   │   ├── contact/
│   │   │   └── page.tsx                   # Route: /contact (S.M MIKAT, tel/WhatsApp, contact form)
│   │   └── api/
│   │       ├── products/
│   │       │   ├── route.ts               # GET /api/products (active catalogue, optional search/filter/sort)
│   │       │   └── [slug]/
│   │       │       └── route.ts           # GET /api/products/[slug] (single active product)
│   │       └── enquiries/
│   │           └── route.ts               # POST /api/enquiries (JSON or multipart, server validation, DB + storage)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── SiteHeader.tsx             # Desktop nav + mobile drawer trigger + EN/AR toggle + WhatsApp CTA
│   │   │   ├── MobileNavDrawer.tsx        # Accessible drawer (focus trap, Escape close, ARIA)
│   │   │   ├── LanguageToggle.tsx         # EN / AR toggle updating <html lang/dir> and persisting cookie/localStorage
│   │   │   ├── SiteFooter.tsx             # Wordmark, nav links, collection links, verified FAD06 contact, copyright
│   │   │   └── SkipLink.tsx               # Keyboard skip-to-content link
│   │   ├── ui/
│   │   │   ├── Button.tsx                 # Variants: primary (Navy), secondary (outline), bronze-link, whatsapp
│   │   │   ├── SectionHeading.tsx         # Eyebrow + Cormorant Garamond heading + optional description
│   │   │   ├── Input.tsx                  # Accessible labeled input with inline error & logical alignment
│   │   │   ├── Select.tsx                 # Accessible labeled select
│   │   │   ├── Textarea.tsx               # Accessible labeled textarea
│   │   │   ├── RadioCardGroup.tsx         # Standard / Custom / Not Sure size mode selector
│   │   │   ├── Badge.tsx                  # Subtle architectural tag (category / customisable)
│   │   │   ├── EmptyState.tsx             # Empty filter/search state with clear action
│   │   │   └── InlineAlert.tsx            # Error / info / confirmed-success banner
│   │   ├── home/
│   │   │   ├── HeroSplit.tsx              # ~44%/56% desktop split hero (~680px), Warm Beige background
│   │   │   ├── CategoryGrid.tsx           # Section A: 8 image-based categories linking to /collections?category=...
│   │   │   ├── CustomPromoSection.tsx     # Section B: Custom Mirror Promotion
│   │   │   ├── SpacesSection.tsx          # Section C: Mirrors for Every Space (5 applications)
│   │   │   ├── WholesaleRetailSection.tsx # Section D: Wholesale and Retail audiences (no MOQ/discounts)
│   │   │   ├── InstallationSection.tsx    # Section E: Mirror Installation (no invented timelines/guarantees)
│   │   │   ├── ShowroomPreview.tsx        # Section F: Dragon Mart 1 Showroom preview
│   │   │   └── ContactCtaSection.tsx      # Section G: Let's Create Something Beautiful + WhatsApp & Quote CTAs
│   │   ├── collections/
│   │   │   ├── CollectionsClient.tsx      # Client orchestrator: search, filters, sort, URL sync, modal/handoff
│   │   │   ├── CategoryNav.tsx            # Horizontal category pills
│   │   │   ├── FilterSidebar.tsx          # Desktop sidebar filters (only data-supported facets)
│   │   │   ├── MobileFilterDrawer.tsx     # Accessible mobile filter sheet
│   │   │   ├── ProductGrid.tsx            # Responsive 1/2/3-col grid
│   │   │   ├── ProductCard.tsx            # Photo, name, category, short desc, sizes (unit-less if TBC), colours, CTAs
│   │   │   └── ProductDetailModal.tsx     # Quick view with "Customise This Mirror" handoff to /quote?product=...
│   │   ├── quote/
│   │   │   ├── QuoteFormClient.tsx        # Full custom quote workflow (loading, errors, duplicate guard, confirmation)
│   │   │   ├── CustomerInfoFields.tsx     # Name, mobile, optional email, customer type
│   │   │   ├── MirrorSpecFields.tsx       # Product selector, category, shape, colour, quantity, intended use, install
│   │   │   ├── SizeSelectorSection.tsx    # Standard catalogue size vs Custom size (W/H/unit decimal) vs Not sure
│   │   │   ├── ReferenceImageUpload.tsx   # Optional JPG/PNG/WebP picker with client preview + remove
│   │   │   ├── EnquirySummaryCard.tsx     # Pre-submit visual review summary (no prices!)
│   │   │   └── QuoteConfirmation.tsx      # Shown ONLY after confirmed 201 backend response + WhatsApp fallback
│   │   ├── contact/
│   │   │   ├── ContactDetailsCard.tsx     # Verified S.M MIKAT, +971 52 847 8251, FAD06, Dragon Mart 1, Near FB Gate
│   │   │   └── ContactFormClient.tsx      # Backend-connected contact form posting to POST /api/enquiries
│   │   └── showroom/
│   │       ├── ShowroomInfoSection.tsx    # Address, contact, Call/WhatsApp/Directions CTAs
│   │       └── ShowroomMapSlot.tsx        # Verified directions link + gated embed (only if verified URL supplied)
│   ├── lib/
│   │   ├── constants/
│   │   │   ├── business.ts                # Single source of truth for verified business info & WhatsApp URL
│   │   │   ├── options.ts                 # Shared enums/options (categories, shapes, units, customer/enquiry types)
│   │   │   └── tokens.ts                  # Mirror Zone colour hex tokens for TS consumers (e.g., meta themeColor)
│   │   ├── data/
│   │   │   └── catalogue-fallback.ts      # Static M0–M3 mirror definitions used ONLY by seed tests/docs (never fakes API success)
│   │   ├── i18n/
│   │   │   ├── types.ts                   # Locale ('en' | 'ar') and TranslationDictionary type
│   │   │   ├── en.ts                      # English strings
│   │   │   ├── ar.ts                      # Arabic strings
│   │   │   └── LanguageContext.tsx        # Client provider, localStorage/cookie sync, <html lang/dir> updater
│   │   ├── supabase/
│   │   │   ├── env.ts                     # Typed env reader + isSupabaseConfigured() / isAdminConfigured() guards
│   │   │   ├── browser.ts                 # Public anon Supabase browser client (reserved for future /admin auth)
│   │   │   └── server.ts                  # Server-only Supabase client (import 'server-only') using service role / anon
│   │   ├── validation/
│   │   │   ├── enquiry.ts                 # Zod schemas for custom quote & contact submissions + dimension rules
│   │   │   ├── product-query.ts           # Zod schema for GET /api/products query params
│   │   │   └── upload.ts                  # File extension, MIME type, size limit, and magic-byte verification
│   │   ├── security/
│   │   │   ├── sanitize.ts                # Whitespace normalization, control-char stripping, safe length caps
│   │   │   ├── rate-limit.ts              # Lightweight per-IP sliding window limiter (swappable to Upstash in prod)
│   │   │   └── reference.ts               # Enquiry reference generator (e.g., MZ-YYYYMMDD-XXXXXX)
│   │   ├── whatsapp.ts                    # Contextual wa.me URL builders (zero pricing, never auto-sent)
│   │   └── seo.ts                         # Metadata helpers & verified-only LocalBusiness JSON-LD builder
│   └── types/
│       ├── database.ts                    # Database row types mirroring Supabase SQL schema
│       ├── product.ts                     # PublicProduct, ProductRecord, ProductFilters, SortOption
│       └── enquiry.ts                     # SizeMode, MeasurementUnit, EnquiryPayload, EnquiryResponse
└── tests/
    ├── validation/
    │   ├── enquiry.test.ts                # Custom dimensions, units, integer quantity, required fields
    │   └── upload.test.ts                 # MIME, extension, size, magic bytes (spoofed JPG/SVG/EXE)
    ├── security/
    │   ├── sanitize-and-whatsapp.test.ts  # XSS/control-char stripping, zero pricing in WhatsApp messages
    │   └── schema-no-pricing.test.ts      # Guards against pricing/cart/checkout terms in DB schema & public types
    └── api/
        ├── products.test.ts               # GET /api/products & [slug] contract + missing-env 503 + hidden supplier_ref
        └── enquiries.test.ts              # POST /api/enquiries forged product_id, unit fidelity, multipart, rate limit
```

*(Note: Optional `/admin` expansion from Section 16 maps cleanly to `src/app/admin/` + `src/lib/supabase/middleware.ts` later without restructuring public routes or database tables.)*

---

## 2. Next.js App Router Routes

| Route | File | Rendering | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | SSR / ISR | Homepage: Split Hero + Sections A–H |
| `/collections` | `src/app/collections/page.tsx` | Dynamic SSR (`searchParams`) | Browse M0–M3 catalogue, search, filter, sort (`Featured`, `Name A–Z`, `Name Z–A`), product-to-quote handoff |
| `/quote` | `src/app/quote/page.tsx` | SSR shell + Client form | Custom Quote form with `?product=<slug>&size=<val>&colour=<val>` prefill, standard/custom/not-sure sizing, image upload, review summary |
| `/showroom` | `src/app/showroom/page.tsx` | Static / ISR | Dragon Mart 1, Shop No. FAD06, Near FB Gate, CTAs, directions link |
| `/contact` | `src/app/contact/page.tsx` | SSR shell + Client form | S.M MIKAT, `+971 52 847 8251`, Call/WhatsApp/Directions, backend-connected contact form |
| `/api/products` | `src/app/api/products/route.ts` | Route Handler (`GET`) | Retrieve active products with optional `q`, `category`, `shape`, `frameType`, `mirrorType`, `customizable`, `sort` |
| `/api/products/[slug]` | `src/app/api/products/[slug]/route.ts` | Route Handler (`GET`) | Retrieve single active product by `slug` (`404` if missing or inactive) |
| `/api/enquiries` | `src/app/api/enquiries/route.ts` | Route Handler (`POST`) | Validate, sanitize, verify product ref, validate upload, store enquiry + attachment metadata in Supabase, return `201` with `enquiryReference` |
| `/sitemap.xml` | `src/app/sitemap.ts` | Metadata Route | Sitemap listing the 5 public routes (no `/api`, no `/admin`) |
| `/robots.txt` | `src/app/robots.ts` | Metadata Route | Crawl rules allowing public pages and disallowing `/api/` and `/admin/` |

**Explicitly absent routes:** No `/cart`, `/checkout`, `/orders`, `/payments`, `/pricing`, or `/calculator`.

---

## 3. Component Hierarchy

```text
RootLayout (src/app/layout.tsx)
└── LanguageProvider (EN/AR + <html lang/dir> sync)
    ├── SkipLink
    ├── SiteHeader
    │   ├── Brand Wordmark (<Link href="/">)
    │   ├── Desktop Nav Links (Home, Collections, Custom Quote, Showroom, Contact)
    │   ├── LanguageToggle (EN / AR)
    │   ├── WhatsApp CTA (external link to wa.me)
    │   └── MobileNavDrawer (Focus-trapped drawer on < lg)
    ├── <main id="main-content">
    │   ├── / → HeroSplit → CategoryGrid → CustomPromoSection → SpacesSection
    │   │       → WholesaleRetailSection → InstallationSection → ShowroomPreview → ContactCtaSection
    │   ├── /collections → SectionHeading → CollectionsClient
    │   │       ├── CategoryNav
    │   │       ├── FilterSidebar (desktop) / MobileFilterDrawer (mobile)
    │   │       ├── ProductGrid → ProductCard[] (or EmptyState)
    │   │       └── ProductDetailModal (handoff to /quote?product=<slug>&...)
    │   ├── /quote → SectionHeading → QuoteFormClient
    │   │       ├── CustomerInfoFields
    │   │       ├── MirrorSpecFields
    │   │       ├── SizeSelectorSection (RadioCardGroup: standard | custom | unsure)
    │   │       ├── ReferenceImageUpload
    │   │       ├── EnquirySummaryCard
    │   │       ├── InlineAlert (validation / network / unconfigured errors)
    │   │       └── QuoteConfirmation (only after confirmed 201 + WhatsApp fallback)
    │   ├── /showroom → SectionHeading → ShowroomInfoSection + ShowroomMapSlot
    │   └── /contact → SectionHeading → ContactDetailsCard + ContactFormClient
    └── SiteFooter
```

---

## 4. TypeScript Interfaces (`src/types/`)

### `src/types/product.ts`

```ts
export type MirrorCategory =
  | 'LED'
  | 'Wavy'
  | 'Round'
  | 'Oval'
  | 'Square'
  | 'Rectangular'
  | 'Arched'
  | 'Window'
  | 'Framed'
  | 'Frameless'
  | 'Decorative'
  | 'Bathroom'
  | 'Salon'
  | 'Other';

export type ProductSortOption = 'featured' | 'name_asc' | 'name_desc';

/**
 * Internal database-aligned product record (server-side only).
 * Keeps supplier_reference strictly for internal identification and enquiry snapshots.
 */
export interface ProductRecord {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  supplierReference: string; // Internal only — never exposed as public display name
  category: string;
  categoryAr: string | null;
  shape: string;
  mirrorType: string | null; // e.g., 'LED' when specified in supplier data; null otherwise
  frameType: string | null;  // null when unspecified by supplier (never invented)
  description: string;
  descriptionAr: string | null;
  imageUrl: string | null;
  availableSizes: string[];       // Exact strings from supplier catalogue (e.g., '50 × 70')
  availableSizesUnit: 'cm' | 'mm' | 'in' | null; // null until business confirms units
  availableColours: string[];     // Empty array when supplier does not specify colour (e.g., M0)
  customSizeAvailable: boolean;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Public API & UI projection. Omits internal supplierReference and timestamps.
 */
export interface PublicProduct {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  category: string;
  categoryAr: string | null;
  shape: string;
  mirrorType: string | null;
  frameType: string | null;
  description: string;
  descriptionAr: string | null;
  imageUrl: string | null;
  availableSizes: string[];
  availableSizesUnit: 'cm' | 'mm' | 'in' | null;
  availableColours: string[];
  customSizeAvailable: boolean;
  sortOrder: number;
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  shape?: string;
  frameType?: string;
  mirrorType?: string;
  customizable?: boolean;
  sort?: ProductSortOption;
}
```

### `src/types/enquiry.ts`

```ts
export type MeasurementUnit = 'cm' | 'mm' | 'in';

export type SizeMode = 'standard' | 'custom' | 'unsure';

export type CustomerType =
  | 'Individual'
  | 'Interior Designer'
  | 'Contractor'
  | 'Business / Wholesale'
  | 'Other';

export type EnquiryType =
  | 'Product Enquiry'
  | 'Custom Mirror'
  | 'Wholesale'
  | 'Installation'
  | 'Showroom Visit'
  | 'Other';

export type IntendedUse =
  | 'Home'
  | 'Bathroom / Washroom'
  | 'Salon'
  | 'Commercial'
  | 'Other';

export type InstallationRequired = 'Yes' | 'No' | 'Not Sure';

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'In Progress'
  | 'Quoted'
  | 'Completed'
  | 'Cancelled';

export interface CustomQuoteRequest {
  source: 'quote';
  fullName: string;
  mobile: string;
  email?: string | null;
  customerType: CustomerType;
  enquiryType?: EnquiryType;
  productId?: string | null;
  mirrorCategory?: MirrorCategory | null;
  shape?: string | null;
  sizeMode: SizeMode;
  selectedStandardSize?: string | null;
  customWidth?: number | null;        // Stored verbatim — never converted
  customHeight?: number | null;       // Stored verbatim — never converted
  measurementUnit?: MeasurementUnit | null;
  colour?: string | null;
  quantity: number;                   // Positive whole integer
  intendedUse?: IntendedUse | null;
  installationRequired?: InstallationRequired | null;
  additionalRequirements?: string | null;
  website?: string;                   // Honeypot anti-spam field (must be empty)
}

export interface ContactEnquiryRequest {
  source: 'contact';
  fullName: string;
  mobile: string;
  email?: string | null;
  enquiryType: EnquiryType;
  message: string;
  website?: string;                   // Honeypot anti-spam field (must be empty)
}

export type EnquirySubmissionPayload = CustomQuoteRequest | ContactEnquiryRequest;

export interface EnquirySuccessResponse {
  ok: true;
  enquiryReference: string;
  attachmentUploaded: boolean;
  message: string;
}

export interface ApiErrorResponse {
  ok: false;
  code:
    | 'VALIDATION_ERROR'
    | 'INVALID_PRODUCT'
    | 'INVALID_ATTACHMENT'
    | 'RATE_LIMITED'
    | 'BACKEND_NOT_CONFIGURED'
    | 'STORAGE_NOT_CONFIGURED'
    | 'INTERNAL_ERROR';
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface EnquiryAttachmentRecord {
  id: string;
  enquiryId: string;
  filePath: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}
```

---

## 5. Supabase Database Schema Design (`supabase/migrations/0001_initial_schema.sql`)

All columns strictly match Section 15 (plus minimal bilingual/sort columns). **Zero price/currency/order columns.**

### Table A: `public.products`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Product ID |
| `name` | `text` | `NOT NULL` | Customer-friendly EN name |
| `name_ar` | `text` | `NULL` | Arabic display name |
| `slug` | `text` | `NOT NULL UNIQUE` | URL-safe slug |
| `supplier_reference` | `text` | `NOT NULL UNIQUE` | Internal only (`M0`, `M1`, `M2`, `M3`) |
| `category` | `text` | `NOT NULL` | e.g., `LED`, `Square`, `Round & Oval`, `Rectangular & Arched` |
| `category_ar` | `text` | `NULL` | Arabic category label |
| `shape` | `text` | `NOT NULL` | e.g., `Rectangular`, `Square`, `Round / Oval`, `Rectangular / Arched` |
| `mirror_type` | `text` | `NULL` | e.g., `LED` where confirmed; `NULL` otherwise |
| `frame_type` | `text` | `NULL` | `NULL` until supplier confirms frame construction |
| `description` | `text` | `NOT NULL` | Factual description only — zero invented specs |
| `description_ar` | `text` | `NULL` | Arabic description |
| `image_url` | `text` | `NULL` | Asset path or Storage URL |
| `available_sizes` | `jsonb` | `NOT NULL DEFAULT '[]'::jsonb` | Array of exact size strings (e.g., `["50 × 70","60 × 80","70 × 90"]`) |
| `available_sizes_unit` | `text` | `NULL CHECK (available_sizes_unit IN ('cm','mm','in'))` | `NULL` for M0–M3 until confirmed |
| `available_colours` | `jsonb` | `NOT NULL DEFAULT '[]'::jsonb` | e.g., `["Black","White","Gold"]`, `[]` for M0 |
| `custom_size_available` | `boolean` | `NOT NULL DEFAULT true` | Supports custom dimension requests |
| `sort_order` | `integer` | `NOT NULL DEFAULT 100` | Featured sort order |
| `active` | `boolean` | `NOT NULL DEFAULT true` | Soft visibility control |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

### Table B: `public.enquiries`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Enquiry UUID |
| `enquiry_reference` | `text` | `NOT NULL UNIQUE` | Human-readable ref (`MZ-YYYYMMDD-XXXXXX`) |
| `full_name` | `text` | `NOT NULL` | Required |
| `mobile` | `text` | `NOT NULL` | Required |
| `email` | `text` | `NULL` | Optional |
| `customer_type` | `text` | `NULL CHECK (customer_type IN ('Individual','Interior Designer','Contractor','Business / Wholesale','Other'))` | Required on quote form |
| `enquiry_type` | `text` | `NOT NULL CHECK (enquiry_type IN ('Product Enquiry','Custom Mirror','Wholesale','Installation','Showroom Visit','Other'))` | Default `'Custom Mirror'` on quote |
| `product_id` | `uuid` | `NULL REFERENCES public.products(id) ON DELETE SET NULL` | Verified server-side FK |
| `product_name_snapshot` | `text` | `NULL` | Copied server-side from `products.name` |
| `supplier_reference_snapshot` | `text` | `NULL` | Internal snapshot copied server-side from `products.supplier_reference` |
| `selected_standard_size` | `text` | `NULL` | Selected catalogue size string |
| `custom_width` | `numeric(10,3)` | `NULL CHECK (custom_width IS NULL OR (custom_width > 0 AND custom_width <= 10000))` | Exact decimal width — never converted |
| `custom_height` | `numeric(10,3)` | `NULL CHECK (custom_height IS NULL OR (custom_height > 0 AND custom_height <= 10000))` | Exact decimal height — never converted |
| `measurement_unit` | `text` | `NULL CHECK (measurement_unit IN ('cm','mm','in'))` | Required whenever `custom_width`/`custom_height` set |
| `shape` | `text` | `NULL` | Preferred shape |
| `colour` | `text` | `NULL` | Preferred colour/frame finish |
| `quantity` | `integer` | `NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10000)` | Positive whole number |
| `intended_use` | `text` | `NULL CHECK (intended_use IN ('Home','Bathroom / Washroom','Salon','Commercial','Other'))` | |
| `installation_required` | `text` | `NULL CHECK (installation_required IN ('Yes','No','Not Sure'))` | |
| `additional_requirements` | `text` | `NULL` | Free text or contact message |
| `reference_image_url` | `text` | `NULL` | Internal private storage path (never public raw URL) |
| `status` | `text` | `NOT NULL DEFAULT 'New' CHECK (status IN ('New','Contacted','In Progress','Quoted','Completed','Cancelled'))` | Workflow status |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Auto-updated via trigger |

**Table constraint:** `CHECK ((custom_width IS NULL AND custom_height IS NULL) OR (custom_width IS NOT NULL AND custom_height IS NOT NULL AND measurement_unit IS NOT NULL))`

### Table C: `public.enquiry_attachments`

| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` | `PRIMARY KEY DEFAULT gen_random_uuid()` | |
| `enquiry_id` | `uuid` | `NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE` | FK to parent enquiry |
| `file_path` | `text` | `NOT NULL` | Storage object path: `enquiries/<enquiry_id>/<uuid>.<ext>` |
| `file_name` | `text` | `NOT NULL` | Sanitized original filename |
| `file_type` | `text` | `NOT NULL CHECK (file_type IN ('image/jpeg','image/png','image/webp'))` | Verified MIME |
| `file_size` | `integer` | `NOT NULL CHECK (file_size > 0 AND file_size <= 5242880)` | Max 5 MB |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |

### Optional Future Table D: `public.admin_users` (v2 — NOT created in v1 migration)
- `user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `role text NOT NULL CHECK (role IN ('admin'))`
- `created_at timestamptz NOT NULL DEFAULT now()`
- Uses Supabase Auth exclusively — no custom password columns.

### Indexes
- `idx_products_active_sort` on `public.products (active, sort_order, name)`
- `idx_products_category` on `public.products (category) WHERE active = true`
- `idx_enquiries_status_created` on `public.enquiries (status, created_at DESC)`
- `idx_enquiry_attachments_enquiry` on `public.enquiry_attachments (enquiry_id)`

### Storage Bucket
- Bucket name: `enquiry-references`
- Visibility: **Private (`public = false`)**
- File size limit: `5242880` bytes (5 MB)
- Allowed MIME types: `['image/jpeg', 'image/png', 'image/webp']`
- Object key format: `enquiries/<enquiry_id>/<crypto-uuid>.<ext>` (never uses raw user filenames in path)

---

## 6. API Endpoint Contracts

### `GET /api/products`
- **Query params (validated by Zod):** `q`, `category`, `shape`, `frameType`, `mirrorType`, `customizable` (`true`/`false`), `sort` (`featured` | `name_asc` | `name_desc`).
- **200 OK:** `{ ok: true, products: PublicProduct[] }` (active products only, `supplierReference` omitted).
- **400 Bad Request:** `{ ok: false, code: 'VALIDATION_ERROR', message, fieldErrors }`.
- **503 Service Unavailable:** `{ ok: false, code: 'BACKEND_NOT_CONFIGURED', message }` if Supabase env vars are missing.
- **500 Internal Server Error:** generic safe message (no stack traces or credentials).

### `GET /api/products/[slug]`
- **Path param:** `slug` (validated lowercase alphanumeric + hyphens, max 100 chars).
- **200 OK:** `{ ok: true, product: PublicProduct }`.
- **404 Not Found:** `{ ok: false, code: 'INVALID_PRODUCT', message: 'Product not found.' }` (covers missing or inactive products).
- **503 Service Unavailable:** `{ ok: false, code: 'BACKEND_NOT_CONFIGURED', message }`.

### `POST /api/enquiries`
- **Accepted Content-Types:** `application/json` (contact form or quote without image) OR `multipart/form-data` (field `payload` = JSON string + optional file field `referenceImage`).
- **Server execution order:**
  1. Check Supabase configuration → `503 BACKEND_NOT_CONFIGURED` if missing.
  2. Enforce rate limit by client IP header → `429 RATE_LIMITED` if exceeded.
  3. Parse JSON / multipart and check honeypot `website` field (reject/discard bots cleanly).
  4. Validate payload with Zod (`enquirySchema`) and sanitize strings.
  5. If `referenceImage` is present: check file size (`≤ 5 MB`), extension (`.jpg`/`.jpeg`/`.png`/`.webp`), declared MIME, and file magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`). Reject invalid files with `400 INVALID_ATTACHMENT`. Confirm Storage bucket readiness before creating the DB row (or return `503 STORAGE_NOT_CONFIGURED` if bucket missing).
  6. If `productId` is provided: query `public.products` where `id = productId AND active = true`. If not found → `400 INVALID_PRODUCT`. Populate `product_name_snapshot` and `supplier_reference_snapshot` strictly from the DB row.
  7. Generate unique `enquiry_reference` (`MZ-YYYYMMDD-XXXXXX`).
  8. Insert into `public.enquiries` using the server-only service-role client (status forced to `'New'`).
  9. If `referenceImage` is present: upload buffer to private bucket `enquiry-references` at `enquiries/<enquiry_id>/<uuid>.<ext>`, insert `enquiry_attachments`, and update `enquiries.reference_image_url` to the storage path. On upload failure, delete/rollback the pending enquiry row or surface `STORAGE_NOT_CONFIGURED`/`INTERNAL_ERROR` honestly without claiming the upload succeeded.
  10. Return `201 Created`: `{ ok: true, enquiryReference, attachmentUploaded, message }`.
- **Zero PII logging:** Never log `full_name`, `mobile`, `email`, or message body in server logs.

---

## 7. Security & RLS Approach

1. **Row Level Security enabled on ALL tables** (`products`, `enquiries`, `enquiry_attachments`).
2. **`public.products`:**
   - `SELECT` allowed for `anon` and `authenticated` **only where `active = true`**.
   - `INSERT` / `UPDATE` / `DELETE` denied for `anon` and standard `authenticated` (managed via migrations/service role or future verified admin).
3. **`public.enquiries` & `public.enquiry_attachments`:**
   - `SELECT`, `UPDATE`, `DELETE` **completely denied** for `anon` and non-admin `authenticated` users.
   - Direct `INSERT` via `anon` is **also denied** by default because all writes go through `POST /api/enquiries` (which runs server-side validation, honeypot, rate limiting, product verification, and `service_role` insert). This eliminates unvalidated direct-to-table spam bypassing the API route.
   - Future v2 `/admin` adds `SELECT`/`UPDATE` policies gated by `EXISTS (SELECT 1 FROM public.admin_users au WHERE au.user_id = auth.uid())`.
4. **Private Storage bucket (`enquiry-references`):**
   - `public = false`. No `anon` policies for `SELECT`, `INSERT`, `UPDATE`, or `DELETE`.
   - Uploads occur strictly server-side via `POST /api/enquiries` with validated magic bytes + MIME + extension + size limit.
   - Future v2 `/admin` reads attachments using short-lived signed URLs issued server-side after admin session verification.
5. **Credential Hygiene:**
   - `src/lib/supabase/server.ts` starts with `import 'server-only';` so Next.js build fails immediately if any Client Component attempts to import it.
   - `SUPABASE_SERVICE_ROLE_KEY` never appears in `NEXT_PUBLIC_*`, client bundles, or responses.
6. **HTTP & Spam Protection:**
   - Security headers configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`).
   - Honeypot `website` field + per-IP sliding-window rate limiter on `POST /api/enquiries` (document Upstash/KV upgrade path for multi-region Vercel serverless deployments).

---

## 8. Environment Variables (`.env.example`)

- `NEXT_PUBLIC_SUPABASE_URL` — Public Supabase project URL (Settings → API). Safe for browser.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Public Supabase anon/publishable key (Settings → API). Protected by RLS.
- `SUPABASE_SERVICE_ROLE_KEY` — **SERVER-ONLY secret** (Settings → API). Never expose in frontend code or commit to Git.

---

## Implementation Tasks (Phase 2 Execution Scope)

### Task 1: Project Scaffold & Tooling Baseline

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `src/app/globals.css`, `src/app/layout.tsx`
- Verify: `.env.example` (already created)

**Interfaces:**
- Produces: runnable Next.js App Router + TypeScript strict + Tailwind CSS + Vitest workspace with `@/*` mapped to `./src/*`.

- [ ] **Step 1: Verify Node.js compatibility and scaffold Next.js + deps**
  Install `next`, `react`, `react-dom`, `zod`, `@supabase/supabase-js`, `@supabase/ssr`, `server-only`, `lucide-react` and dev deps `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `vitest`, `@vitejs/plugin-react` using `npm`.
- [ ] **Step 2: Configure `tsconfig.json` (`strict: true`, `@/*` -> `./src/*`), `next.config.ts` (security headers + `images.formats`), `vitest.config.ts`, and `.gitignore` (must ignore `.env`, `.env.local`, `.env.*.local` while keeping `.env.example`)**
- [ ] **Step 3: Add Mirror Zone colour tokens to `src/app/globals.css` (`@theme` block with exact hex tokens) and configure `Cormorant Garamond`, `Inter`, and `IBM Plex Sans Arabic` via `next/font/google` in `src/app/layout.tsx`**
- [ ] **Step 4: Run verification**
  Run: `npm run typecheck && npm run build`
  Expected: EXIT 0 with zero TypeScript or build errors.
- [ ] **Step 5: Commit**
  `git add . && git commit -m "chore: scaffold Next.js App Router TypeScript Tailwind baseline"`

---

### Task 2: Domain Types, Verified Constants & Zero-Pricing Guard Test

**Files:**
- Create: `src/types/product.ts`, `src/types/enquiry.ts`, `src/types/database.ts`, `src/lib/constants/business.ts`, `src/lib/constants/options.ts`, `src/lib/constants/tokens.ts`, `src/lib/whatsapp.ts`
- Test: `tests/security/schema-no-pricing.test.ts`, `tests/security/sanitize-and-whatsapp.test.ts`

**Interfaces:**
- Produces: `PublicProduct`, `ProductRecord`, `ProductFilterParams`, `CustomQuoteRequest`, `ContactEnquiryRequest`, `EnquirySubmissionPayload`, `EnquirySuccessResponse`, `ApiErrorResponse`, `BUSINESS_INFO`, `buildWhatsAppUrl(params)`.

- [ ] **Step 1: Write failing unit tests**
  - `tests/security/sanitize-and-whatsapp.test.ts`: asserts `buildWhatsAppUrl` uses `https://wa.me/971528478251`, includes product name, custom width/height + exact unit (e.g., `120.5 × 80.25 in`), colour, quantity, and contains NO currency symbols or price keywords (`AED`, `USD`, `$`, `price`, `cost`, `estimate`). Also asserts unit-less supplier sizes never append `cm` or `in`.
  - `tests/security/schema-no-pricing.test.ts`: scans `src/types/*.ts` and `supabase/migrations/*.sql` (once created) to verify absence of forbidden tokens (`price`, `cart`, `checkout`, `payment`, `currency`, `discount`).
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run tests/security/sanitize-and-whatsapp.test.ts`
  Expected: FAIL (modules not found).
- [ ] **Step 3: Implement types, constants (`BUSINESS_INFO` with exact verified details only), `src/lib/security/sanitize.ts`, and `src/lib/whatsapp.ts`**
- [ ] **Step 4: Run tests to verify pass**
  Run: `npx vitest run tests/security/sanitize-and-whatsapp.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add src/types src/lib/constants src/lib/security/sanitize.ts src/lib/whatsapp.ts tests/security && git commit -m "feat: add product/enquiry types, verified business constants, and WhatsApp builder"`

---

### Task 3: Supabase SQL Migration, RLS Policies & M0–M3 Seed

**Files:**
- Create: `supabase/migrations/0001_initial_schema.sql`, `supabase/seed.sql`
- Test: `tests/security/schema-no-pricing.test.ts` (asserts SQL includes `ENABLE ROW LEVEL SECURITY` on all 3 tables, zero `anon` SELECT policies on `enquiries`/`enquiry_attachments`, private `enquiry-references` bucket, `available_sizes_unit` NULL for M0–M3, and zero pricing/cart/checkout columns).

**Interfaces:**
- Produces: Database tables `public.products`, `public.enquiries`, `public.enquiry_attachments`, `updated_at` trigger, private bucket `enquiry-references`, and idempotent M0–M3 seed rows.

- [ ] **Step 1: Extend `tests/security/schema-no-pricing.test.ts` with assertions for RLS, private storage bucket, M0–M3 exact sizes, and NULL supplier units**
- [ ] **Step 2: Run test to verify failure**
  Run: `npx vitest run tests/security/schema-no-pricing.test.ts`
  Expected: FAIL (`0001_initial_schema.sql` missing).
- [ ] **Step 3: Write `supabase/migrations/0001_initial_schema.sql` and `supabase/seed.sql`**
  - Seed rows strictly from Section 9:
    - `M0`: `LED Wall Mirror` (slug `led-wall-mirror`), sizes `["90 × 180"]`, `available_sizes_unit: null`, colours `[]`
    - `M1`: `Square Mirror Collection` (slug `square-mirror-collection`), sizes `["40 × 40","50 × 50","60 × 60","70 × 70","80 × 80","90 × 90","100 × 100","120 × 120"]`, `available_sizes_unit: null`, colours `["Black","White","Gold"]`
    - `M2`: `Round & Oval Mirror Collection` (slug `round-and-oval-mirror-collection`), sizes `["40 × 40","50 × 50","60 × 60","70 × 70","80 × 80","90 × 90","100 × 100","120 × 120"]`, `available_sizes_unit: null`, colours `["Black","White","Gold"]`
    - `M3`: `Rectangular & Arched Mirror Collection` (slug `rectangular-and-arched-mirror-collection`), sizes `["50 × 70","60 × 80","70 × 90"]`, `available_sizes_unit: null`, colours `["Black","White","Gold"]`
- [ ] **Step 4: Run test to verify pass**
  Run: `npx vitest run tests/security/schema-no-pricing.test.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git add supabase tests/security/schema-no-pricing.test.ts && git commit -m "feat: add Supabase schema, strict RLS policies, and M0-M3 seed"`

---

### Task 4: Server Validation, Supabase Clients & API Route Handlers

**Files:**
- Create: `src/lib/supabase/env.ts`, `src/lib/supabase/browser.ts`, `src/lib/supabase/server.ts`, `src/lib/validation/enquiry.ts`, `src/lib/validation/product-query.ts`, `src/lib/validation/upload.ts`, `src/lib/security/rate-limit.ts`, `src/lib/security/reference.ts`, `src/app/api/products/route.ts`, `src/app/api/products/[slug]/route.ts`, `src/app/api/enquiries/route.ts`
- Test: `tests/validation/enquiry.test.ts`, `tests/validation/upload.test.ts`, `tests/api/products.test.ts`, `tests/api/enquiries.test.ts`

**Interfaces:**
- Consumes: `src/types/product.ts`, `src/types/enquiry.ts`, `src/lib/security/sanitize.ts`.
- Produces:
  - `GET /api/products` → `{ ok: true, products: PublicProduct[] } | ApiErrorResponse`
  - `GET /api/products/[slug]` → `{ ok: true, product: PublicProduct } | ApiErrorResponse`
  - `POST /api/enquiries` → `{ ok: true, enquiryReference, attachmentUploaded, message } | ApiErrorResponse`

- [ ] **Step 1: Write failing tests covering all validation and Review Focus cases**
  - `tests/validation/enquiry.test.ts`: valid decimal custom width/height (`120.5`, `80.25`, `in`) stored verbatim without conversion; rejects zero/negative dimensions, missing unit on custom size, decimal/zero quantity, invalid enum values, missing required fields.
  - `tests/validation/upload.test.ts`: accepts valid JPEG/PNG/WebP magic bytes ≤ 5 MB; rejects spoofed `.jpg` with SVG/HTML/EXE header, rejects `.svg`/`.pdf`, rejects > 5 MB.
  - `tests/api/products.test.ts`: returns active products without `supplierReference`; filters by `q`/`category`/`sort`; returns `404` for inactive/unknown slug; returns `503 BACKEND_NOT_CONFIGURED` when env vars absent.
  - `tests/api/enquiries.test.ts`: returns `400 INVALID_PRODUCT` for forged/inactive `productId`; overwrites `product_name_snapshot` from DB; returns `503 BACKEND_NOT_CONFIGURED` when env missing; returns `400 INVALID_ATTACHMENT` on spoofed image; returns `429 RATE_LIMITED` past threshold; never logs PII.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run tests/validation tests/api`
  Expected: FAIL (modules not defined).
- [ ] **Step 3: Implement Supabase env/clients (`server.ts` with `import 'server-only'`), Zod schemas, upload magic-byte checker, rate limiter, reference generator, and the 3 API Route Handlers**
- [ ] **Step 4: Run tests and typecheck**
  Run: `npx vitest run && npm run typecheck`
  Expected: ALL PASS, zero type errors.
- [ ] **Step 5: Commit**
  `git add src/lib/supabase src/lib/validation src/lib/security src/app/api tests/validation tests/api && git commit -m "feat: implement validation, server-only Supabase clients, and API routes"`

---

## Self-Review Checklist

- **Spec coverage:**
  - Section 4 (Next.js App Router, React, TS, Tailwind, Supabase, RLS, Storage, Vercel, env vars) → Covered in Sections 1, 5, 7, 8 & Tasks 1, 3, 4.
  - Section 5 (routes `/`, `/collections`, `/quote`, `/showroom`, `/contact`) → Covered in Sections 1 & 2.
  - Section 9 (M0–M3 attributes, customer-friendly names, internal `supplier_reference`, unit-less until confirmed) → Covered in Section 4, 5 & Task 3.
  - Section 15 (`products`, `enquiries`, `enquiry_attachments`, optional `admin_users`, statuses, 3 API endpoints, RLS, private uploads) → Covered in Sections 5, 6 & 7.
  - Section 22 (`.env.example` with exact 3 variables) → Created in workspace root.
  - Section 23 (zero pricing, cart, checkout, invented info, or fake success) → Enforced across all sections + pinned by `tests/security/schema-no-pricing.test.ts`.
- **Step scan:** Every task has explicit files, Interfaces block, checkable test assertions, commands, and commit steps. No vague placeholders.
- **Type consistency:** `ProductRecord` / `PublicProduct` / `CustomQuoteRequest` / `ContactEnquiryRequest` / `ApiErrorResponse` / `EnquirySuccessResponse` match across TypeScript definitions, SQL columns, and API contracts.
- **Review Focus:** All 5 high-risk edge cases are explicitly tied to owning task tests.
- **Note on Phase 3–9:** UI design implementation (Phase 3), full page builds (Phase 4), live Supabase integration (Phase 5–6), full QA (Phase 7), SEO/CWV (Phase 8), and deployment guide (Phase 9) remain sequenced in `.planning/ROADMAP.md` and will get dedicated phase plans after Phase 2 review/approval.
