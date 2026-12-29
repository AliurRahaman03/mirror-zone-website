# Mirror Zone Website — Final Delivery Report

Covers all 17 delivery items specified in **Section 24** of [MASTER_PROMPT.md](MASTER_PROMPT.md).

---

## 1. Completed Pages and Routes

| Route | Type | Purpose |
| :--- | :--- | :--- |
| `/` | Page (SSR) | Split-screen hero (`44fr / 56fr`, `min-h-[680px]`, `#E9DFD0`) + Sections A–H |
| `/collections` | Page (SSR shell + live API client) | Category pills, search, desktop filter sidebar, mobile filter drawer (`Escape` close), sorting (`Featured`, `Name A–Z`, `Name Z–A`), empty state, detail modal |
| `/quote` | Page (SSR shell + Client form) | Custom mirror quotation form, product prefill, `Standard`/`Custom`/`Not Sure` sizing, optional image upload, visual summary, honest submission state + WhatsApp fallback |
| `/showroom` | Page (SSR) | Verified Dragon Mart 1 / Shop No. `FAD06` info, call/WhatsApp/directions CTAs (no invented hours or coordinates) |
| `/contact` | Page (SSR shell + Client form) | Verified `S.M MIKAT` & `+971 52 847 8251` contact block, direct links, backend-connected contact form |
| `/_not-found` | Error page | Branded accessible 404 page |
| `/sitemap.xml` | Metadata Route | Dynamic sitemap listing the 5 public routes only |
| `/robots.txt` | Metadata Route | Allows `/`, disallows `/api/` and `/admin/`, references `/sitemap.xml` |
| `GET /api/products` | Route Handler | Active public catalogue (`PublicProduct[]`, token-aware filters, sort, no `supplier_reference`) |
| `GET /api/products/[slug]` | Route Handler | Single active public product (`404` for unknown/inactive/unsafe slug) |
| `POST /api/enquiries` | Route Handler | Validated JSON or multipart enquiry submission, rate limit, honeypot, DB + private Storage persistence |

*Explicitly absent:* No `/cart`, `/checkout`, `/orders`, `/payments`, `/pricing`, or `/calculator` routes.

---

## 2. Technologies Used

- **Frontend:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `7.1.2` (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS `4.3.5`, `lucide-react`
- **Typography:** Google Fonts via `next/font/google` — `Cormorant Garamond` (headings), `Inter` (body/UI), `Noto Sans Arabic` (Arabic & RTL headings)
- **Backend & Validation:** Next.js Route Handlers, Zod `4.6.7`, `@supabase/supabase-js` `2.121.0`, `@supabase/ssr` `0.12.7`, `server-only`
- **Testing:** Vitest `5.1.2` (`14` test files, `88` automated tests)
- **Hosting Target:** Vercel + Supabase (PostgreSQL + Storage + RLS)
- **Runtime Audited:** Node.js `v26.15.1`, npm `12.2.3`

---

## 3. Frontend Architecture

- **Design Tokens (`src/app/globals.css`, `src/lib/constants/tokens.ts`):** Exact hex palette (`#172B42`, `#E9DFD0`, `#F8F6F1`, `#A58C70`, `#292724`, `#D8D0C5`, `#243D59`, `#FFFFFF`), `:focus-visible` outline, `prefers-reduced-motion`, and `.mz-ltr-inline` bidi isolation for phone numbers/addresses/dimensions.
- **Logical-Only CSS:** Verified by automated scan (`tests/design/logical-css-and-compliance.test.ts`) across all components and `globals.css` — zero physical directional classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`).
- **Component Organization:**
  - `src/components/layout/` — `SkipLink`, `SiteHeader`, `MobileNavDrawer` (portaled to `document.body`), `LanguageToggle`, `SiteFooter`
  - `src/components/ui/` — `Button`, `SectionHeading`, `Badge`, `Input`, `Select`, `Textarea`, `RadioCardGroup`, `InlineAlert`, `EmptyState`
  - `src/components/home/` — `HeroSplit`, `CategoryGrid`, `CustomPromoSection`, `SpacesSection`, `WholesaleRetailSection`, `InstallationSection`, `ShowroomPreview`, `ContactCtaSection`
  - `src/components/collections/` — `CollectionsClient`, `ProductCard`, `ProductDetailModal` (portaled)
  - `src/components/quote/` — `QuoteFormClient`
  - `src/components/showroom/` — `ShowroomClient`
  - `src/components/contact/` — `ContactClient`
- **Verified Constants:** `src/lib/constants/business.ts` is the single source of truth for Mirror Zone's verified business details.

---

## 4. Backend Architecture

- **Server-Only Isolation:** `src/lib/supabase/server.ts` opens with `import 'server-only';`. `SUPABASE_SERVICE_ROLE_KEY` is never exposed to client bundles or API responses.
- **Safe Env Guard:** `src/lib/supabase/env.ts` validates HTTP/HTTPS URLs with `new URL()` and returns `null` when missing/malformed, producing structured `503 BACKEND_NOT_CONFIGURED` responses (suppressing env var names when `NODE_ENV === 'production'`).
- **Sanitization & Validation:** `src/lib/security/sanitize.ts` (control-char stripping + multiline newline preservation), `src/lib/validation/enquiry.ts`, `src/lib/validation/product-query.ts`, `src/lib/validation/upload.ts`.
- **Spam & Abuse Protection:** Honeypot field (`website`) + bounded per-IP sliding-window rate limiter (`src/lib/security/rate-limit.ts`, key cap `64`, map cap `1000` with expired-key pruning).
- **Zero PII Logging:** Automated test verifies zero `console.*` calls in `src/app/api/` and confirms customer names/phones/emails/messages are never logged.

---

## 5. Supabase Database Tables

Defined across `supabase/migrations/0001_initial_schema.sql` and `supabase/migrations/0002_rls_anon_insert_and_hardening.sql`:

1. **`public.products`:** `id`, `name`, `name_ar`, `slug`, `supplier_reference` (internal, excluded from public `SELECT` grant), `category`, `category_ar`, `shape`, `mirror_type`, `frame_type`, `description`, `description_ar`, `image_url`, `available_sizes` (`jsonb`), `available_sizes_unit` (`NULL` until confirmed), `available_colours` (`jsonb`), `custom_size_available`, `sort_order`, `active`, `created_at`, `updated_at`.
2. **`public.enquiries`:** `id`, `enquiry_reference` (`MZ-YYYYMMDD-XXXXXX`), `full_name`, `mobile`, `email`, `customer_type`, `enquiry_type`, `product_id` (FK → `products.id`), `product_name_snapshot`, `supplier_reference_snapshot`, `selected_standard_size`, `custom_width` (`numeric(10,3)`), `custom_height` (`numeric(10,3)`), `measurement_unit` (`cm`/`mm`/`in`), `shape`, `colour`, `quantity`, `intended_use`, `installation_required`, `additional_requirements`, `reference_image_url`, `status` (`New`, `Contacted`, `In Progress`, `Quoted`, `Completed`, `Cancelled`), `created_at`, `updated_at`.
3. **`public.enquiry_attachments`:** `id`, `enquiry_id` (FK → `enquiries.id` `ON DELETE CASCADE`), `file_path`, `file_name`, `file_type` (`image/jpeg`, `image/png`, `image/webp`), `file_size` (`≤ 5242880`), `created_at`.
4. **Private Storage Bucket:** `enquiry-references` (`public = false`, `5 MB` max, JPEG/PNG/WebP MIME whitelist).
5. **Optional v2 Expansion:** `public.admin_users` (documented in Phase 2 architecture plan for future `/admin` using Supabase Auth).

---

## 6. API Endpoints

- **`GET /api/products`:** Filters (`q`, `category`, `shape`, `frameType`, `mirrorType`, `customizable`, `sort`: `featured` | `name_asc` | `name_desc`) with token-aware matching for compound categories/shapes (`Round & Oval`, `Rectangular & Arched`). Projects `PublicProduct` (no `supplier_reference`).
- **`GET /api/products/[slug]`:** Validates slug format (`^[a-z0-9-]+$`), returns active `PublicProduct` or `404 INVALID_PRODUCT`.
- **`POST /api/enquiries`:** Accepts `application/json` or `multipart/form-data` (`payload` + optional `referenceImage`). Runs config check → rate limit → payload validation → honeypot → pre-buffer size & magic-byte image check → DB `productId` verification + `selectedStandardSize` check → `23505` collision retry once → Storage upload + attachment metadata + enquiry update with atomic rollback/cleanup on failure.

---

## 7. Custom-Size Functionality

- Supports **3 size modes:** `Standard Catalogue Size`, `Custom Size`, and `Not Sure`.
- Custom mode accepts positive decimals (`0.001`–`10000`, up to `3` decimal places matching `numeric(10,3)`), explicit measurement unit (`cm`, `mm`, `in`), and positive whole-number quantity (`1`–`10000`).
- **Zero silent conversion:** Raw numeric values and chosen unit are stored separately and displayed verbatim in the Enquiry Summary and WhatsApp message.
- Product context (`product`, `productId`, `productName`, `size`, `colour`, `qty`) carries seamlessly from `/collections` → `/quote` via `src/lib/quote-link.ts` (never exposing `supplier_reference` in URLs).

---

## 8. Product Catalogue Implementation

- Seeded in `supabase/seed.sql` and mirrored for offline preview in `src/lib/data/catalogue.ts`:
  - **M0 — LED Mirror:** `90 × 180` | Colours: unspecified (`[]`)
  - **M1 — Square Mirror Collection:** `40 × 40` to `120 × 120` (8 sizes) | Black, White, Gold
  - **M2 — Round & Oval Mirror Collection:** `40 × 40` to `120 × 120` (8 sizes) | Black, White, Gold
  - **M3 — Rectangular & Arched Mirror Collection:** `50 × 70`, `60 × 80`, `70 × 90` | Black, White, Gold
- `available_sizes_unit` remains **`NULL`** everywhere until confirmed by Mirror Zone.
- Zero pricing, thickness, materials, warranties, or supplier codes shown as customer-facing names.

---

## 9. English and Arabic Support

- Full `EN / AR` toggle (`LanguageToggle`) backed by typed dictionaries (`src/lib/i18n/en.ts`, `src/lib/i18n/ar.ts`) with automated key-parity tests.
- Switches `<html lang="en|ar" dir="ltr|rtl">`, uses `Noto Sans Arabic` for Arabic body **and** headings, keeps phone numbers/addresses/dimensions readable via `.mz-ltr-inline`, and persists across navigation and full refresh via `mz-locale` cookie (read during SSR in `layout.tsx`) + `localStorage`.

---

## 10. Security and RLS Implementation

- RLS enabled on `products`, `enquiries`, and `enquiry_attachments`.
- `products`: column-level `GRANT SELECT` to `anon`/`authenticated` for active rows only, excluding `supplier_reference`.
- `enquiries` & `enquiry_attachments`: broad privileges revoked (`REVOKE ALL`); constrained anonymous `INSERT` only (`status = 'New'`, valid quantity/length/MIME/size); **anonymous `SELECT`, `UPDATE`, and `DELETE` strictly blocked**.
- `set_updated_at()` hardened with `SET search_path = ''`.
- Security headers in `next.config.ts` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`).
- Strict `import 'server-only'` guard on service-role Supabase client.

---

## 11. Forms and Enquiry Workflow

- Both `/quote` and `/contact` feature inline field validation (client + server `fieldErrors`), `aria-busy` loading states, synchronous duplicate-submit prevention (`submittingRef`), full input preservation on failure, honeypot anti-spam field, confirmed-only success views (`201 Created`), and contextual prefilled `https://wa.me/971528478251` fallbacks containing zero pricing.

---

## 12. Image Upload Functionality

- Optional `JPG/JPEG`, `PNG`, and `WebP` upload (`max 5 MB`) with client-side preview and removal button.
- Server validates file size and empty-file checks **before** buffering bytes into memory, verifies extension + declared MIME + binary magic bytes (blocking spoofed SVG/HTML/EXE payloads), stores under UUID keys inside private `enquiry-references` bucket, and returns honest `503 STORAGE_NOT_CONFIGURED` with enquiry rollback if the bucket is missing.

---

## 13. Tests Actually Performed and Exact Results

- **`npm test` (`vitest run`):** `14 passed (14)` test files, **`88 passed (88)`** tests passing (`error-handling`: 5, `products`: 6, `enquiries`: 13, `custom-dimensions-matrix`: 12, `enquiry`: 10, `upload`: 5, `schema-no-pricing`: 8, `rls-enforcement-contract`: 4, `static-compliance-all`: 4, `sanitize-and-whatsapp`: 7, `seo-and-a11y`: 6, `i18n`: 3, `logical-css-and-compliance`: 3, `quote-link`: 2).
- **`npm run typecheck` (`tsc --noEmit`):** **PASS** (`0` errors).
- **`npm run build` (`next build`):** **PASS** (all 5 pages, 3 API routes, `/_not-found`, `/robots.txt`, `/sitemap.xml`).
- **Live Browser Verification (`http://localhost:3000`):**
  - 10/10 viewport × language matrix on `/` (`1440×900`, `1024×768`, `768×1024`, `390×844`, `360×800` × EN/AR): `0` horizontal scroll, clean header geometry, `0` JS console errors, all rendered images HTTP `200`.
  - EN/AR persistence across `/` → `/collections` → `/quote` → `/showroom` → `/contact` + reload on `/contact`: **PASS**.
  - Mobile nav drawer (`360px`, `390px`) opaque Soft Ivory portal + `Escape` close: **PASS**.
  - `/collections` search, filters, `Name A–Z`/`Z–A` sort, modal handoff (`product`, `productId`, `productName`, `size`, `colour`, no `supplierReference`), stacked 3-col buttons: **PASS**.
  - `/quote` prefill, custom dimensions (`120.5 × 80.25 in`), honest `503` alert, input preservation, WhatsApp fallback: **PASS**.
  - `/contact` AR `360px` isolated LTR phone number: **PASS**.
  - Exact `tel:+971528478251`, `wa.me/971528478251`, and Google Maps directions links: **PASS**.

---

## 14. Remaining Limitations

1. **Live Supabase execution not run in this environment:** `.env.local` / remote Supabase credentials have not been configured here yet; real Postgres RLS & Storage uploads must be smoke-tested after applying migrations in Supabase.
2. **Supplier catalogue units (M0–M3):** Remain `NULL` / unlabelled until confirmed by Mirror Zone.
3. **Production photography:** 3 bespoke generated mirror images (`hero-mirror.jpg`, `cat-wavy.jpg`, `cat-framed.jpg`) are included in `public/images/`; remaining category/showroom/product slots render architectural placeholders (ready to swap with final photography — image-generation quota was rate-limited).
4. **Verified Google Maps coordinates & opening hours:** Intentionally omitted until confirmed by the business.
5. **ESLint:** Not installed/configured in `package.json`.
6. **Multi-instance rate limiting:** Current limiter is in-memory per serverless instance; pair with Upstash Redis / KV for distributed enforcement in high-traffic production.
7. **Admin dashboard (`/admin`):** Reserved as optional v2 expansion (not implemented in v1).
8. **Git CLI:** Not installed in this environment; branches/commits must be run locally.

---

## 15. Required Environment Variables

See [.env.example](../.env.example):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
```

---

## 16. Local Development Commands

```bash
npm install
cp .env.example .env.local   # Add your Supabase credentials (never commit)
npm run dev                  # Start dev server at http://localhost:3000
npm test                     # Run 14 Vitest suites (88 tests)
npm run typecheck            # Run TypeScript compiler check
npm run build                # Production build (requires network for Google Fonts)
npm run start                # Serve production build locally
```

---

## 17. Deployment Instructions

See [DEPLOYMENT.md](DEPLOYMENT.md) for the complete step-by-step Supabase SQL/RLS/Storage setup, Vercel deployment steps, custom domain DNS guidance, and production verification checklist.
