# Roadmap: Mirror Zone Website

Source of truth: `docs/MASTER_PROMPT.md` (Section 21 — Development Workflow).

## Phases

- [x] **Phase 1: Repository Audit** — Inspect existing framework, dependencies, folder structure, routes, components, styling, backend integrations, and existing functionality; report findings before architectural changes.
- [x] **Phase 2: Architecture** — Define application structure, page routes, component hierarchy, product data structure, Supabase schema, API endpoints, authentication/security approach, and environment variables.
- [x] **Phase 3: Design** — Establish brand tokens, typography, header, hero, product cards, forms, responsive behaviour, and RTL/LTR behaviour.
- [x] **Phase 4: Frontend Development** — Implement all requested pages (`/`, `/collections`, `/quote`, `/showroom`, `/contact`) and interactions.
- [x] **Phase 5: Backend Development** — Implement Supabase connection, database schema, RLS policies, Enquiry API, Product API, custom-size data handling, image upload handling, form validation, and spam protection.
- [x] **Phase 6: Integration** — Connect all forms and product enquiry flows to the backend. Verify product selections and custom dimensions carry into enquiry submissions.
- [x] **Phase 7: Testing** — Test navigation, mobile menu, language switching, product search, filters, standard/custom size selection, form validation, backend submission, database storage, image uploads, WhatsApp/contact links, responsive layouts, RTL/LTR layouts, and security policies.
- [x] **Phase 8: SEO and Performance** — Complete technical SEO, image optimisation, accessibility, and performance improvements.
- [x] **Phase 9: Deployment** — Prepare for Vercel and Supabase deployment with environment variable list, database migration instructions, Supabase/Storage configuration, Vercel deployment instructions, domain configuration guidance, and production testing checklist.

## Phase Details

### Phase 1: Repository Audit
**Goal:** Inspect the existing repository completely without writing application code, report findings clearly, and initialize GSD Core.
**Depends on:** Nothing (first phase)
**Requirements:** Baseline audit (prerequisite to ARCH-01)
**Success Criteria** (what must be true):
  1. Complete audit of framework, dependencies, folder structure, routes, components, styling, backend integrations, existing functionality, and available local tooling is documented.
  2. GSD Core planning directory (`.planning/`) is initialized with all 9 phases from Section 21 of `docs/MASTER_PROMPT.md`.
  3. No application code or architectural changes are made prior to user approval.
**Plans:** 1 plan (executed inline during audit)

### Phase 2: Architecture
**Goal:** Define the full technical architecture and scaffold the approved Next.js App Router + TypeScript + Tailwind CSS + Supabase foundation.
**Depends on:** Phase 1 + user approval
**Requirements:** ARCH-01, ARCH-02, ARCH-03
**Success Criteria** (what must be true):
  1. Folder structure, routing, component hierarchy, i18n strategy, and product/enquiry TypeScript contracts are defined.
  2. Supabase schema (`products`, `enquiries`, `enquiry_attachments`, optional `admin_users`), RLS model, Storage strategy, and API contracts are specified.
  3. `.env.example` and project scaffold (when approved) match Section 4 and Section 22.
**Plans:** 1 plan drafted — [2026-12-30-phase-2-architecture.md](../docs/superpowers/plans/2026-12-30-phase-2-architecture.md) (4 tasks)

### Phase 3: Design
**Goal:** Establish the Mirror Zone design system, typography, core UI primitives, responsive layout patterns, and EN/AR RTL/LTR system.
**Depends on:** Phase 2
**Requirements:** DSGN-01, DSGN-02, DSGN-03, I18N-01
**Success Criteria** (what must be true):
  1. Exact brand palette tokens, colour balance guidelines, and Cormorant Garamond / Inter / Arabic font setup are configured.
  2. Header (desktop + mobile drawer), footer, split-screen hero, product card, and form primitives are built with logical CSS properties.
  3. `EN / AR` toggle updates `<html lang>` and `dir`, persists across navigation/refresh, and keeps numbers/addresses readable.
**Plans:** TBD

### Phase 4: Frontend Development
**Goal:** Implement all 5 website pages and all customer-facing browsing, custom sizing, and WhatsApp enquiry flows.
**Depends on:** Phase 3
**Requirements:** PAGE-01, PAGE-02, PAGE-03, PAGE-04, PAGE-05, PAGE-06, WA-01
**Success Criteria** (what must be true):
  1. `/`, `/collections`, `/quote`, `/showroom`, and `/contact` render completely in EN and AR with responsive layouts.
  2. `/collections` supports category links, search, desktop sidebar filters, mobile filter drawer, A–Z / Z–A / Featured sorting, empty state, and clear filters.
  3. `/quote` supports standard size, custom size (`cm`/`mm`/`in` decimal values), and "not sure" assistance, carrying selected product context into a review summary.
  4. Zero pricing, cart, checkout, invented specs, or unconfirmed units appear anywhere.
**Plans:** TBD

### Phase 5: Backend Development
**Goal:** Implement the production-ready Supabase backend, API endpoints, validation, Storage uploads, RLS policies, and spam protection.
**Depends on:** Phase 2 (can proceed alongside or after Phase 4)
**Requirements:** BACK-01, BACK-02, BACK-03, BACK-04, BACK-05
**Success Criteria** (what must be true):
  1. SQL migrations and M0–M3 seed script define `products`, `enquiries`, and `enquiry_attachments` with strict RLS policies.
  2. `GET /api/products`, `GET /api/products/[slug]`, and `POST /api/enquiries` enforce server-side validation, sanitization, and original dimension+unit storage.
  3. Reference image upload validation (`JPG/JPEG`, `PNG`, `WebP`, size/type checks) and graceful missing-config handling are implemented.
  4. Service-role credentials remain strictly server-side; anonymous users cannot read/modify enquiries.
**Plans:** TBD

### Phase 6: Integration
**Goal:** Connect all frontend forms and enquiry flows end-to-end to the live backend APIs.
**Depends on:** Phase 4, Phase 5
**Requirements:** INTG-01
**Success Criteria** (what must be true):
  1. Product-to-quote handoff preserves product ID, name, internal supplier reference, selected standard size or custom dimensions + unit, colour, and quantity.
  2. `/quote` and `/contact` submit to `POST /api/enquiries`, prevent duplicate submits, preserve inputs on failure, and display success only after confirmed backend persistence.
  3. WhatsApp fallback and contextual `wa.me` links carry accurate, price-free enquiry summaries.
**Plans:** TBD

### Phase 7: Testing
**Goal:** Execute real verification across functionality, security, responsive viewports, and bilingual RTL/LTR layouts.
**Depends on:** Phase 6
**Requirements:** TEST-01
**Success Criteria** (what must be true):
  1. Navigation, mobile menu, EN/AR switching, search, filters, sorting, standard/custom size validation, backend submission, DB storage, uploads, and contact/WhatsApp links are tested with recorded evidence.
  2. Responsive and RTL/LTR visual/layout checks are completed at `1440px`, `1024px`, `768px`, `390px`, and `360px` in both EN and AR.
  3. RLS and security checks confirm private enquiries cannot be read, modified, or deleted anonymously.
**Plans:** TBD

### Phase 8: SEO and Performance
**Goal:** Complete technical SEO (verified Dubai/UAE local search only), image optimization, accessibility, and Core Web Vitals improvements.
**Depends on:** Phase 7
**Requirements:** SEOP-01
**Success Criteria** (what must be true):
  1. Unique titles, meta descriptions, canonical URLs, Open Graph metadata, `sitemap.xml`, `robots.txt`, and verified-only structured data (no prices/reviews/ratings/hours/coordinates) are implemented.
  2. Responsive optimized images, lazy loading below the fold, semantic HTML, focus states, contrast, and reduced-motion support are verified.
**Plans:** TBD

### Phase 9: Deployment
**Goal:** Prepare the complete Vercel + Supabase deployment package and final delivery report (Section 24).
**Depends on:** Phase 8
**Requirements:** DEPL-01
**Success Criteria** (what must be true):
  1. `.env.example`, Supabase migration/RLS/Storage setup guide, Vercel deployment steps, domain guidance, and production testing checklist are documented.
  2. Final delivery report covers all 17 items required in Section 24 of `docs/MASTER_PROMPT.md`.
**Plans:** TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Repository Audit | 1/1 | Complete | 2026-12-30 |
| 2. Architecture | 1/1 | Complete (Review fixes applied — ready for PR/CodeRabbit) | 2026-12-30 |
| 3. Design | 1/1 | Complete (Verified EN/AR at 1440/768/360px — ready for PR/CodeRabbit) | 2026-12-30 |
| 4. Frontend Development | 1/1 | Complete (All 5 routes built & verified — ready for PR/CodeRabbit) | 2026-12-30 |
| 5. Backend Development | 1/1 | Complete (55/55 tests, migrations 0001–0002, RLS hardened) | 2026-12-30 |
| 6. Integration | 1/1 | Complete (API wiring, handoff, 57/57 tests — live DB pending env) | 2026-12-30 |
| 7. Testing | 1/1 | Complete (82/82 tests, 10/10 viewport×lang matrix PASS) | 2026-12-30 |
| 8. SEO and Performance | 1/1 | Complete (SEO, JSON-LD, sitemap, robots, 88/88 tests) | 2026-12-30 |
| 9. Deployment | 1/1 | Complete (DEPLOYMENT.md + 17-item FINAL_DELIVERY_REPORT.md) | 2026-12-30 |
