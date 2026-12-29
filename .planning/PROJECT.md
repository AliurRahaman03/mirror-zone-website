# Mirror Zone Website

## What This Is

A production-ready, bilingual (English / Arabic), quotation-driven business website for **Mirror Zone**, a custom-made mirror business located in Dragon Mart 1, Dubai, UAE. It showcases mirror collections, supports custom-size and quotation enquiries with optional reference image uploads, and connects customers directly via a real backend (Supabase) and contextual WhatsApp enquiries.

This is **NOT** an e-commerce store: no shopping cart, checkout, online payments, or pricing anywhere on the site.

## Core Value

Enable homeowners, designers, architects, contractors, salons, hospitality clients, and wholesale buyers to explore Mirror Zone's mirror collections, request exact custom dimensions (stored with original value and unit), and submit genuine quotation enquiries persisted securely in Supabase.

## Business Details (Verified Only)

- **Business name:** Mirror Zone
- **Contact person:** S.M MIKAT
- **Mobile / WhatsApp:** `+971 52 847 8251` (`https://wa.me/971528478251`)
- **Shop number:** FAD06
- **Location:** Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates

### Business Activities

- Custom-made mirrors
- Decorative and wall mirrors
- Wavy mirrors
- Round and oval mirrors
- LED and backlit mirrors
- Window-style mirrors
- Framed and frameless mirrors
- Bathroom and washroom mirrors
- Salon mirrors
- Commercial mirror installations
- Wholesale and retail mirror sales
- Mirror installation services

### Target Customers

Homeowners, interior designers, architects, contractors, salons and beauty businesses, hotels and hospitality businesses, commercial property owners, retail customers, and wholesale buyers.

## Requirements

### Validated

(None yet — greenfield repository. Only `docs/MASTER_PROMPT.md` exists.)

### Active

- [ ] Premium modern-luxury visual identity using exact Mirror Zone tokens (Deep Navy `#172B42`, Warm Beige `#E9DFD0`, Soft Ivory `#F8F6F1`, Antique Bronze `#A58C70`, Charcoal `#292724`, Warm Taupe `#D8D0C5`, Navy Hover `#243D59`, White `#FFFFFF`), Cormorant Garamond + Inter + Noto Sans Arabic / IBM Plex Sans Arabic
- [ ] All 5 public routes: `/`, `/collections`, `/quote`, `/showroom`, `/contact`
- [ ] Full English / Arabic (`EN / AR`) localization with proper `ltr`/`rtl`, logical CSS properties, and persistence across navigation and refresh
- [ ] Structured, database-ready product catalogue (M0–M3 supplier attributes with customer-facing names and internal `supplier_reference`)
- [ ] Custom-size request flow supporting standard size, custom size (`cm`, `mm`, `in` stored verbatim without silent conversion), and "not sure" assistance
- [ ] Real backend via Next.js Route Handlers + Supabase PostgreSQL + Supabase Storage (reference image uploads) + RLS policies
- [ ] Contextual WhatsApp integration (`https://wa.me/971528478251`) with prefilled messages and zero pricing
- [ ] Technical SEO (Dubai/UAE local keywords, metadata, Open Graph, canonicals, sitemap, `robots.txt`, verified-only structured data), performance, and accessibility across `1440px`, `1024px`, `768px`, `390px`, `360px` in EN and AR
- [ ] Deployment readiness for Vercel + Supabase (`.env.example`, migrations, RLS/storage setup, checklist)

### Out of Scope

- Shopping cart, checkout, online payment, or order processing
- Product prices, price estimates, price ranges, or price calculators (including in metadata, SEO, WhatsApp messages, DB public fields, or structured data)
- Invented business history, customer reviews, ratings, certifications, guarantees, opening hours, coordinates, delivery promises, or service coverage
- Invented product specs, materials, thickness, warranties, or assumed measurement units for existing M0–M3 supplier catalogue dimensions
- Fake success states, simulated backend submissions, or unauthenticated public access to customer enquiries

## Context

- **Repository state (Phase 1 audit, 2026-12-30):** Greenfield. Contains only `docs/MASTER_PROMPT.md` (25,680 bytes). No framework, `package.json`, source files, routes, styling, backend config, or `.git` directory yet.
- **Local runtime detected:** Node.js `v26.15.1`, npm `12.2.3`. `pnpm` and `git` were not found on PATH inside the current shell environment.
- **Source of truth:** `docs/MASTER_PROMPT.md` (Sections 1–24).

## Constraints

- **Stack (greenfield default from Section 4):** Next.js (App Router), React, TypeScript, Tailwind CSS (or consistent maintainable styling), Next.js Route Handlers, Supabase PostgreSQL + Storage + RLS, hosted on Vercel + Supabase.
- **Security:** Server-side validation, Supabase service-role key never exposed to client, strict RLS (anonymous insert-only for enquiries; no public read/update/delete), rate limiting/spam protection, validated image uploads (`JPG/JPEG`, `PNG`, `WebP`).
- **Strict Business Rules (Section 23):** No pricing anywhere, no e-commerce features, no invented data/units, real backend confirmation only.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js App Router + TypeScript + Supabase + Vercel | Specified in `docs/MASTER_PROMPT.md` Section 4 for greenfield repositories | — Pending approval (Phase 2) |
| Do not label M0–M3 supplier dimensions with units until confirmed by the business | Section 9 & Section 23 rule 12 prohibit assuming `cm` or `in` | — Pending business confirmation |
| Admin dashboard (`/admin`) kept optional/extensible in architecture | Section 16 specifies designing so `/admin` can be added cleanly without rebuilding | — Pending scope confirmation (Phase 2) |

---
*Last updated: 2026-12-30 after Phase 1 repository audit*
