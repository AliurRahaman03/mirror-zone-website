# Mirror Zone Website

Bilingual (**English / Arabic**), quotation-driven business website for **Mirror Zone**, a custom-made mirror business at **Shop No. FAD06, Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates**.

> **Business Model:** Quotation-driven only — **no** shopping cart, checkout, online payments, or pricing anywhere on the site.

## Verified Business Information

- **Business:** Mirror Zone
- **Contact Person:** S.M MIKAT
- **Mobile / WhatsApp:** `+971 52 847 8251` ([WhatsApp](https://wa.me/971528478251))
- **Location:** Shop No. FAD06, Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates

## Key Features

- **Modern-Luxury Design System:** Deep Navy (`#172B42`), Warm Beige (`#E9DFD0`), Soft Ivory (`#F8F6F1`), Antique Bronze (`#A58C70`), Charcoal (`#292724`), Warm Taupe (`#D8D0C5`), Navy Hover (`#243D59`), and White (`#FFFFFF`) with `Cormorant Garamond`, `Inter`, and `Noto Sans Arabic`.
- **Full EN / AR Localization (`ltr` / `rtl`):** Persistent `mz-locale` cookie + `localStorage` toggle, logical-only CSS properties, and isolated LTR readability for phone numbers, addresses, and dimensions.
- **5 Public Routes:**
  - `/` — Split-screen hero and Sections A–H
  - `/collections` — Live API catalogue (`GET /api/products` & `/api/products/[slug]`), category navigation, search, desktop filter sidebar, mobile filter drawer (`Escape` close), `Featured` / `Name A–Z` / `Name Z–A` sorting, detail modal, and product-to-quote handoff
  - `/quote` — Custom quote form with `Standard` / `Custom` (`cm`, `mm`, `in` decimal values stored verbatim without conversion) / `Not Sure` modes, optional `JPG`/`PNG`/`WebP` reference image upload (`≤ 5 MB`), visual summary, and `POST /api/enquiries` persistence
  - `/showroom` — Dragon Mart 1 / Shop No. `FAD06` showroom details, call/WhatsApp/directions CTAs
  - `/contact` — Direct contact details and backend-connected contact form
- **Secure Backend (Supabase + Next.js Route Handlers):**
  - PostgreSQL schema (`products`, `enquiries`, `enquiry_attachments`) and private Storage bucket (`enquiry-references`)
  - Strict Row Level Security (RLS): public `SELECT` on active `products` columns only (excluding internal `supplier_reference`); constrained anonymous `INSERT` on `enquiries` & `enquiry_attachments`; anonymous `SELECT`, `UPDATE`, and `DELETE` strictly blocked
  - Zod server validation, magic-byte upload verification, honeypot anti-spam, bounded per-IP rate limiting, atomic Storage rollback on error, and zero PII logging
  - `SUPABASE_SERVICE_ROLE_KEY` isolated strictly server-side (`import 'server-only'`)
- **Technical SEO & Accessibility:** Unique page metadata, canonical URLs, Open Graph tags, `sitemap.xml`, `robots.txt`, verified-only `LocalBusiness` JSON-LD, `next/image` lazy loading below the fold, skip link, keyboard focus indicators, and `prefers-reduced-motion`.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4 (logical properties only)
- **Validation & Data:** Zod v4, `@supabase/supabase-js`, `@supabase/ssr`, `server-only`
- **Testing:** Vitest (`14` suites, `88` tests)
- **Deployment Target:** Vercel + Supabase

## Local Development

```bash
npm install
cp .env.example .env.local   # Add your own Supabase credentials (never commit)
npm run dev                  # http://localhost:3000
```

### Scripts

```bash
npm run dev        # Start local development server
npm test           # Run all Vitest suites (88 tests)
npm run typecheck  # Run tsc --noEmit
npm run build      # Create production build (requires network for Google Fonts)
npm run start      # Serve production build locally
```

## Environment Variables

See [.env.example](.env.example):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=
```

Never commit `.env.local` or real secrets, and never expose `SUPABASE_SERVICE_ROLE_KEY` under a `NEXT_PUBLIC_*` variable.

## Documentation

- [Deployment Guide (Supabase + Vercel)](docs/DEPLOYMENT.md)
- [Final Delivery Report (Section 24)](docs/FINAL_DELIVERY_REPORT.md)
- [Master Prompt Specification](docs/MASTER_PROMPT.md)
- [Phase 2 Architecture Plan](docs/superpowers/plans/2026-12-30-phase-2-architecture.md)
