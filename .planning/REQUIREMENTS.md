# Requirements: Mirror Zone Website

**Defined:** 2026-12-30
**Core Value:** Quotation-driven, bilingual (EN/AR) modern-luxury mirror website enabling customers to browse collections, specify custom dimensions, and submit real enquiries securely via Supabase.

## v1 Requirements

Derived from `docs/MASTER_PROMPT.md` (Sections 1–24).

### Architecture & Setup

- [ ] **ARCH-01**: Scaffold Next.js (App Router) + React + TypeScript + Tailwind CSS project structure with centralized design tokens and `.env.example`
- [ ] **ARCH-02**: Define clean route map (`/`, `/collections`, `/quote`, `/showroom`, `/contact`), reusable component hierarchy, structured product data types, and maintainable i18n architecture
- [ ] **ARCH-03**: Document Supabase schema (`products`, `enquiries`, `enquiry_attachments`, optional `admin_users`), RLS policies, Storage bucket strategy, and API contracts

### Design System & Bilingual UX

- [ ] **DSGN-01**: Apply exact Mirror Zone colour palette (`#172B42`, `#E9DFD0`, `#F8F6F1`, `#A58C70`, `#292724`, `#D8D0C5`, `#243D59`, `#FFFFFF`) and balanced ratios (40% Ivory, 30% Beige, 23% Navy, 7% Bronze/supporting)
- [ ] **DSGN-02**: Load and configure typography: `Cormorant Garamond` (headings), `Inter` (body/nav/buttons), and `Noto Sans Arabic` or `IBM Plex Sans Arabic` (Arabic)
- [ ] **DSGN-03**: Build responsive header/navigation (desktop + accessible mobile drawer), footer, split-screen hero (`~44%/56%`, `~680px` desktop height), product cards, and form primitives
- [ ] **I18N-01**: Full EN/AR toggle switching `<html lang>` and `dir` (`ltr`/`rtl`), using logical CSS properties, keeping phone numbers/addresses readable, and persisting selection across navigation and refresh

### Frontend Pages & Features

- [ ] **PAGE-01**: Home page (`/`) with Hero plus Sections A–H (Shop by Category, Custom Mirror Promotion, Mirrors for Every Space, Wholesale and Retail, Mirror Installation, Showroom Preview, Contact CTA, Footer)
- [ ] **PAGE-02**: Collections page (`/collections`) with category nav, search, desktop filter sidebar, mobile filter drawer, sorting (`Featured`, `Name A–Z`, `Name Z–A`), empty state, clear filters, and product-to-quote handoff
- [ ] **PAGE-03**: Product catalogue implementing M0–M3 supplier attributes with customer-friendly names, internal `supplier_reference`, no invented specs, no unconfirmed dimension units, and zero pricing
- [ ] **PAGE-04**: Custom Quote page (`/quote`) with customer/mirror fields, standard/custom/not-sure size selection (`cm`/`mm`/`in` decimal values stored verbatim), product-specific prefill, visual review summary, and optional reference image upload
- [ ] **PAGE-05**: Showroom page (`/showroom`) with verified Dragon Mart 1 / Shop FAD06 info, call/WhatsApp/directions CTAs, map link/embed (no invented coordinates or hours)
- [ ] **PAGE-06**: Contact page (`/contact`) with verified contact details (`S.M MIKAT`, `+971 52 847 8251`), click-to-call, WhatsApp link, directions, and backend-connected contact form
- [ ] **WA-01**: Contextual WhatsApp integration (`https://wa.me/971528478251`) with prefilled enquiry details and zero pricing; never auto-sent

### Backend, Database & Security

- [ ] **BACK-01**: Supabase client/server setup, SQL migrations for `products`, `enquiries`, and `enquiry_attachments`, and seed data for M0–M3
- [ ] **BACK-02**: Row Level Security policies allowing anonymous enquiry submission while preventing public read/update/delete of customer records and protecting admin access
- [ ] **BACK-03**: `GET /api/products`, `GET /api/products/[slug]`, and `POST /api/enquiries` Route Handlers with server-side validation, sanitization, product reference verification, and custom-dimension validation
- [ ] **BACK-04**: Secure reference image upload handling (`JPG/JPEG`, `PNG`, `WebP`) with MIME/extension/size checks and Supabase Storage policies (graceful config-missing feedback if unconfigured)
- [ ] **BACK-05**: Rate limiting / spam protection and strict secret hygiene (service-role key server-only)

### Integration, QA, SEO & Deployment

- [ ] **INTG-01**: Connect all forms, product enquiries, custom dimensions, and contact submissions end-to-end to real API routes; show success only after confirmed persistence, preserve input on error, prevent duplicate submits
- [ ] **TEST-01**: Verify navigation, mobile menu, EN/AR switching, search, filters, sorting, custom sizing, validation, backend storage, uploads, WhatsApp/tel links, RLS security, and responsive layouts (`1440px`, `1024px`, `768px`, `390px`, `360px`) in EN and AR
- [ ] **SEOP-01**: Technical SEO for Dubai/UAE keywords (titles, meta descriptions, semantic HTML, alt text, OG, canonicals, `sitemap.xml`, `robots.txt`, verified-only JSON-LD with zero prices/reviews/ratings/hours/coordinates), image optimization, CWV, and accessibility
- [ ] **DEPL-01**: Prepare Vercel + Supabase deployment package: `.env.example`, migration & storage docs, domain guidance, local dev commands, production checklist, and final delivery report (Section 24)

## v2 Requirements (Optional Expansion)

- **ADMIN-01**: Protected `/admin` dashboard using Supabase Auth (login, enquiry list/details, search/status filter, status updates, authorized image viewing, secure export)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Shopping cart, checkout, payment | Business is strictly quotation-driven (Sections 1 & 23) |
| Pricing, estimates, ranges, calculators | Strictly forbidden across UI, DB public fields, SEO, metadata, and WhatsApp (Section 23) |
| Invented reviews, ratings, hours, coordinates, history, guarantees | Strictly forbidden (Sections 2, 14, 19, 23) |
| Assumed dimension units for M0–M3 | Supplier catalogue does not specify units; requires business confirmation (Sections 9 & 23) |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| ARCH-01, ARCH-02, ARCH-03 | Phase 2 | Pending |
| DSGN-01, DSGN-02, DSGN-03, I18N-01 | Phase 3 | Pending |
| PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05, PAGE-06, WA-01 | Phase 4 | Pending |
| BACK-01, BACK-02, BACK-03, BACK-04, BACK-05 | Phase 5 | Pending |
| INTG-01 | Phase 6 | Pending |
| TEST-01 | Phase 7 | Pending |
| SEOP-01 | Phase 8 | Pending |
| DEPL-01 | Phase 9 | Pending |

**Coverage:**
- v1 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Last updated: 2026-12-30 during GSD Core initialization*
