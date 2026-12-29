# Mirror Zone — Vercel & Supabase Deployment Guide

This guide covers deploying the **Mirror Zone** quotation-driven website to **Vercel** (Next.js App Router frontend + API Route Handlers) and **Supabase** (PostgreSQL database + private Storage bucket + Row Level Security).

---

## 1. Required Environment Variables

Copy `.env.example` to `.env.local` for local development, and configure the same keys in **Vercel → Project Settings → Environment Variables**.

| Variable | Exposure | Required | Source | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (browser + server) | Yes | Supabase Dashboard → Project Settings → API → Project URL | Connects public catalogue reads and server client |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (browser + server, RLS-enforced) | Yes | Supabase Dashboard → Project Settings → API → `anon` / publishable key | Public read access to active `products` columns only |
| `SUPABASE_SERVICE_ROLE_KEY` | **SERVER-ONLY SECRET** | Yes | Supabase Dashboard → Project Settings → API → `service_role` key | Used exclusively inside `src/lib/supabase/server.ts` (`import 'server-only'`) for `POST /api/enquiries` writes and private Storage uploads |
| `NEXT_PUBLIC_SITE_URL` | Public | Recommended in prod | Your verified domain (e.g., `https://yourdomain.com`, no trailing slash) | Used for canonical URLs, Open Graph metadata, `sitemap.xml`, `robots.txt`, and `LocalBusiness` JSON-LD |

> **Security rule:** Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`, never paste real values into `.env.example`, and never commit `.env.local` to Git.

---

## 2. Supabase Database & Storage Setup

1. **Create a Supabase project** in your preferred region (e.g., Middle East / nearest available region to UAE).
2. **Apply SQL migrations in order** (via Supabase SQL Editor or Supabase CLI `supabase db push`):
   1. `supabase/migrations/0001_initial_schema.sql` — Creates `public.products`, `public.enquiries`, `public.enquiry_attachments`, indexes, `updated_at` trigger, RLS enablement, column-level `SELECT` grant on `public.products` (excluding `supplier_reference`), and the private `enquiry-references` Storage bucket (`public = false`, `5 MB` max, `image/jpeg`, `image/png`, `image/webp`).
   2. `supabase/migrations/0002_rls_anon_insert_and_hardening.sql` — Hardens `set_updated_at()` with `SET search_path = ''`, tightens `chk_custom_dimensions_triplet`, revokes all broad permissions from `anon`/`authenticated`, and enables constrained anonymous `INSERT` only (`status = 'New'`, valid MIME/size) while blocking anonymous `SELECT`, `UPDATE`, and `DELETE`.
3. **Seed the M0–M3 catalogue** by running `supabase/seed.sql` (idempotent `ON CONFLICT (supplier_reference) DO UPDATE`).
   - Verify `available_sizes_unit` stays `NULL` for M0–M3 until Mirror Zone confirms the supplier catalogue units.
4. **Confirm Storage bucket settings** under **Storage → Buckets → `enquiry-references`**:
   - **Public bucket:** `OFF` (`false`)
   - **File size limit:** `5 MB` (`5242880` bytes)
   - **Allowed MIME types:** `image/jpeg`, `image/png`, `image/webp`
   - No anonymous `SELECT`, `LIST`, or `DELETE` policies on `storage.objects`.
5. **Confirm RLS enforcement** using the anon key (must succeed for active `products` public columns; must return error/empty for `products.supplier_reference`, `enquiries` SELECT/UPDATE/DELETE, and `enquiry_attachments` SELECT/UPDATE/DELETE).

---

## 3. Vercel Deployment Steps

1. Push your repository to GitHub (after initializing Git locally and opening/merging your PRs).
2. In **Vercel Dashboard → Add New → Project**, import the `mirror-zone` repository.
3. Confirm detected framework: **Next.js** (build command: `npm run build`, output directory: default `.next`, install command: `npm install`).
   - *No custom `vercel.json` is required for standard Next.js App Router deployment.*
4. Add environment variables for **Production** (and **Preview** as needed):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (set to your custom domain once connected)
5. Trigger **Deploy**.
6. Note on **multi-instance rate limiting:** `src/lib/security/rate-limit.ts` uses an in-memory per-instance sliding window. For high-traffic production across multiple serverless instances, pair it with a shared KV store (e.g., Upstash Redis).

---

## 4. Custom Domain & DNS Guidance

1. In **Vercel → Project Settings → Domains**, add your primary domain (e.g., `yourdomain.com` and optional `www.yourdomain.com`).
2. Add the exact `A` / `CNAME` records displayed by Vercel at your DNS provider.
3. Wait for automatic HTTPS/TLS certificate issuance.
4. Update `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables to `https://<your-primary-domain>` (no trailing slash) and redeploy so `sitemap.xml`, `robots.txt`, canonical tags, Open Graph URLs, and `LocalBusiness` JSON-LD match your live domain.

---

## 5. Production Testing Checklist

Run these checks against the deployed production URL after setting env vars and applying migrations:

- [ ] `GET /api/products` returns `200 OK` with active M0–M3 products and **no** `supplier_reference` or pricing fields.
- [ ] `GET /api/products/square-mirror-collection` returns `200 OK`; unknown slug returns `404`.
- [ ] Direct Supabase REST check with `NEXT_PUBLIC_SUPABASE_ANON_KEY`:
  - `GET /rest/v1/products?select=id,name` succeeds (`200`).
  - `GET /rest/v1/products?select=supplier_reference` is **denied** (`403` / column privilege error).
  - `GET /rest/v1/enquiries` is **denied** or returns zero rows.
  - `PATCH` / `DELETE` on `enquiries` and `enquiry_attachments` are **denied**.
- [ ] `/collections`: verify preview banner disappears once live API returns `200 OK`; test search, category pills, shape/type filters, `Name A–Z` / `Name Z–A` sort, `Clear filters`, and modal handoff to `/quote`.
- [ ] `/quote`: submit a real **custom-size** enquiry (`120.5` × `80.25`, `in`, qty `2`) with a valid JPG/PNG/WebP reference photo; verify:
  - UI shows `QuoteConfirmation` with `MZ-YYYYMMDD-XXXXXX` reference only after `201 Created`.
  - Row exists in `public.enquiries` with exact `custom_width = 120.5`, `custom_height = 80.25`, `measurement_unit = 'in'`, `status = 'New'`, and server-populated `product_name_snapshot` / `supplier_reference_snapshot`.
  - File exists in private `enquiry-references` bucket and metadata row exists in `public.enquiry_attachments`.
  - Delete the test enquiry and test attachment afterwards.
- [ ] `/contact`: submit a real test message; verify row exists in `public.enquiries` with `status = 'New'`.
- [ ] Upload negative test: confirm `.svg` or disguised `.jpg` is rejected with `400 INVALID_ATTACHMENT`.
- [ ] EN / AR switch persists across navigation and page reload (`<html lang="ar" dir="rtl">` and `<html lang="en" dir="ltr">`).
- [ ] Phone (`tel:+971528478251`), WhatsApp (`https://wa.me/971528478251`), and Google Maps directions links work on mobile and desktop with zero pricing in WhatsApp text.
- [ ] `/sitemap.xml` lists the 5 public routes only; `/robots.txt` disallows `/api/` and `/admin/`.
- [ ] Verify responsive layout at `1440px`, `1024px`, `768px`, `390px`, and `360px` in EN and AR.
- [ ] Confirm **zero prices, carts, checkouts, payments, unverified hours, coordinates, reviews, or unconfirmed M0–M3 units** appear anywhere.
