# MASTER PROMPT — MIRROR ZONE WEBSITE

## 1. ROLE AND OBJECTIVE

Act as a senior full-stack developer, UI/UX designer, software architect, and SEO specialist.

Build a complete, production-ready website for **Mirror Zone**, a custom-made mirror business located in Dragon Mart 1, Dubai, UAE.

The website must communicate a premium modern-luxury brand identity and provide customers with an easy way to explore mirror collections, request custom sizes, submit quotation enquiries, and contact the business.

This is a **quotation-driven business website**, NOT a traditional e-commerce store.

* Do not implement shopping cart, checkout, online payment, or product pricing.
* Build a functional website, not just a visual prototype. All forms, buttons, navigation, language switching, and backend integrations must work.

---

## 2. BUSINESS INFORMATION

* **Business name:** Mirror Zone
* **Contact person:** S.M MIKAT
* **Mobile:** +971 52 847 8251
* **Shop number:** FAD06
* **Location:** Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates.

### Business Activities

* Custom-made mirrors.
* Decorative and wall mirrors.
* Wavy mirrors.
* Round and oval mirrors.
* LED and backlit mirrors.
* Window-style mirrors.
* Framed and frameless mirrors.
* Bathroom and washroom mirrors.
* Salon mirrors.
* Commercial mirror installations.
* Wholesale and retail mirror sales.
* Mirror installation services.

### Target Customers

* Homeowners.
* Interior designers.
* Architects.
* Contractors.
* Salons and beauty businesses.
* Hotels and hospitality businesses.
* Commercial property owners.
* Retail customers.
* Wholesale buyers.

> **Important:** Do not invent business history, customer reviews, ratings, certifications, guarantees, opening hours, delivery promises, or service coverage.

---

## 3. BRAND IDENTITY AND DESIGN SYSTEM

Create a premium modern-luxury visual identity. The website should feel:

* Elegant
* Minimal
* Architectural
* Sophisticated
* Timeless
* Premium
* Professional

Avoid generic e-commerce templates and overly decorative designs.

### Brand Colour Palette

Use these exact colours as the primary design tokens:

* **Deep Navy:** `#172B42`
* **Warm Beige:** `#E9DFD0`
* **Soft Ivory:** `#F8F6F1`
* **Antique Bronze:** `#A58C70`
* **Charcoal:** `#292724`
* **Warm Taupe:** `#D8D0C5`
* **Navy Hover:** `#243D59`
* **White:** `#FFFFFF`

**Suggested colour balance:**

* Ivory: 40%
* Beige: 30%
* Navy: 23%
* Bronze and supporting colours: 7%

Use bronze sparingly for small accents, borders, and hover effects.

### Typography

* **Headings:** Cormorant Garamond
* **Body text, navigation, and buttons:** Inter
* **Arabic typography:** Noto Sans Arabic or IBM Plex Sans Arabic

### Visual Design Rules

* Generous whitespace.
* Large, high-quality mirror photography.
* Clean product grids.
* Elegant typography.
* Subtle borders.
* Restrained shadows.
* Consistent spacing.
* Smooth, subtle transitions.
* Responsive layouts.
* No excessive gradients.
* No bright colours.
* No unnecessary animations.
* No excessive rounded corners.

Mirror photography must be the primary visual focus.

---

## 4. TECHNOLOGY AND ARCHITECTURE

First inspect the existing repository. Do not assume the project is empty or replace existing architecture without understanding it.

If starting from scratch, use:

### Frontend

* Next.js with App Router.
* React.
* TypeScript.
* Tailwind CSS or a consistent maintainable styling system.

### Backend

* Next.js API routes / Route Handlers.
* Supabase PostgreSQL database.
* Supabase Storage for customer reference image uploads.
* Supabase Row Level Security (RLS).

### Hosting

* Vercel for the website and Next.js backend.
* Supabase for database and file storage.

Use environment variables for all credentials and secrets. Never expose Supabase service-role keys or private credentials in frontend code.

Create reusable components, centralized design tokens, structured product data, reusable form components, and maintainable routing.

---

## 5. WEBSITE PAGES

Create these pages:

1. **Home** — `/`
2. **Collections** — `/collections`
3. **Custom Quote** — `/quote`
4. **Showroom** — `/showroom`
5. **Contact** — `/contact`

Make all routes functional and responsive.

---

## 6. HEADER AND NAVIGATION

Create a premium navigation bar with:

* Mirror Zone logo or wordmark.
* Home.
* Collections.
* Custom Quote.
* Showroom.
* Contact.
* English / Arabic language toggle.
* WhatsApp enquiry CTA.

### Desktop

* Clean horizontal navigation.
* Appropriate spacing.
* Sticky navigation if it improves usability.

### Mobile

* Compact header.
* Accessible menu button.
* Functional mobile navigation drawer.
* Language toggle.
* WhatsApp CTA.

Use consistent active states, hover states, keyboard accessibility, and focus indicators.

---

## 7. HOMEPAGE — HERO SECTION

### Layout

Create a split-screen hero:

* **Left:** Text and CTA.
* **Right:** Large luxury mirror photograph.
* Approximately 44% text and 56% image on desktop.
* Suggested desktop height: approximately `680px`.
* Warm beige background.

### Hero Content

* **Eyebrow:** `BESPOKE MIRROR COLLECTION`
* **Main heading:** `Reflect Your Style. Define Your Space.`
* **Supporting heading:** `Beautifully Crafted. Exclusively Yours.`
* **Description:** `Discover custom-made mirrors designed for your space and style. From elegant decorative mirrors to bathroom, salon and statement wall mirrors, find the right reflection for every interior.`
* **Primary CTA:** `Explore Collection`
* **Secondary CTA:** `Customise Your Mirror`
* **Microcopy:** `DESIGNED FOR YOUR SPACE · MADE TO YOUR VISION`

### Hero Image Direction

Use a premium luxury interior featuring a large statement mirror. The mirror should be the main visual focus. Preferred visual elements:

* Oversized organic, arched, or designer-framed mirror.
* Beige and ivory interior.
* Natural stone.
* Neutral furniture.
* Soft natural daylight.
* Realistic mirror reflection.
* Premium architectural photography.

Do not use generic stock photographs where the mirror is barely visible.

---

## 8. HOMEPAGE SECTIONS

Build the following sections:

### A. Shop by Category

Create an image-based category grid:

* Wavy Mirrors
* Round Mirrors
* Backlit Mirrors
* Window Mirrors
* Framed Mirrors
* Frameless Mirrors
* Decorative Mirrors
* Bathroom Mirrors

Each category must link to the relevant collection filter.

### B. Custom Mirror Promotion

* **Heading:** `Your Space. Your Style. Your Mirror.`
* **Description:** `Create a mirror that fits your dimensions, design preferences and interior requirements.`
* **CTA:** `Request a Custom Quote`

### C. Mirrors for Every Space

Show relevant applications:

* Living rooms and bedrooms.
* Bathrooms and washrooms.
* Salons and beauty spaces.
* Commercial interiors.
* Decorative wall installations.

### D. Wholesale and Retail

Communicate that Mirror Zone serves:

* Individual customers.
* Residential projects.
* Interior designers.
* Contractors.
* Wholesale buyers.
* Commercial projects.

Do not invent minimum order quantities or discounts.

### E. Mirror Installation

Explain the mirror installation service.

* **CTA:** `Enquire About Installation`

Do not invent installation timelines, coverage areas, or service guarantees.

### F. Showroom Preview

Show the Dragon Mart 1 location.

* **CTA:** `Visit Our Showroom`

### G. Contact CTA

* **Heading:** `Let's Create Something Beautiful.`
* Include a WhatsApp contact option and custom quotation CTA.

### H. Footer

Include:

* Logo.
* Short business description.
* Navigation links.
* Collection links.
* Shop address.
* Contact person.
* Phone number.
* WhatsApp link.
* Copyright information.

Only include social media links if real URLs are supplied.

---

## 9. PRODUCT CATALOGUE

Build a structured, database-ready product catalogue.

* Use customer-friendly product names rather than displaying supplier codes as the main product names.
* Keep supplier reference codes in the product data for internal identification.

### Supplier Catalogue Attributes

**Product M0 — LED Mirror**

* Type: LED mirror
* Available size: `90 × 180`
* Colour: Not specified

**Product M1 — Square Mirror Collection**

* Available sizes: `40 × 40`, `50 × 50`, `60 × 60`, `70 × 70`, `80 × 80`, `90 × 90`, `100 × 100`, `120 × 120`
* Available colours: Black, White, Gold

**Product M2 — Round and Oval Mirror Collection**

* Available sizes: `40 × 40`, `50 × 50`, `60 × 60`, `70 × 70`, `80 × 80`, `90 × 90`, `100 × 100`, `120 × 120`
* Available colours: Black, White, Gold

**Product M3 — Rectangular and Arched Mirror Collection**

* Available sizes: `50 × 70`, `60 × 80`, `70 × 90`
* Available colours: Black, White, Gold

### Important Notes

* The supplier catalogue does not specify measurement units.
* Do not assume that these catalogue dimensions are centimetres or inches.
* Confirm the correct unit with the business before labelling these existing dimensions with a unit.
* Do not invent additional product specifications, thickness, materials, warranties, or technical features.
* Use supplier photographs as visual references, but do not assume they are final high-resolution production assets.

### Product Cards

Each card should display:

* Product photograph.
* Customer-friendly product name.
* Product category.
* Short description.
* Available standard sizes.
* Available colours, where specified.
* Customisation availability.
* View Details or Request a Quote CTA.

Never display supplier prices.

---

## 10. CUSTOM SIZE FUNCTIONALITY

This is a core website feature. Customers must be able to request mirrors in their own dimensions instead of being restricted to standard catalogue sizes.

Create a dedicated customisation interface on the Custom Quote page and within relevant product enquiry flows.

### Custom Size Options

Allow customers to choose:

1. Standard catalogue size.
2. Custom size.
3. Not sure — request assistance.

### Custom Dimensions Form

When the customer selects Custom Size, display:

* Width
* Height
* Measurement unit
* Quantity
* Preferred shape
* Preferred colour/frame finish, where applicable
* Additional requirements

Allow the customer to choose a measurement unit:

* Centimetres (`cm`)
* Millimetres (`mm`)
* Inches (`in`)

Width and height must accept valid decimal values where appropriate.

**Validation rules:**

* Required width and height.
* Positive values only.
* Reasonable input limits.
* Valid measurement units.
* Quantity must be a positive whole number.

Do not silently convert or change customer-entered dimensions. Store the original numeric values and selected measurement unit separately in the database. Display the submitted dimensions clearly in the enquiry summary.

### Product-Specific Customisation

If a customer selects a product first, carry the following information into the quote form:

* Product ID
* Product name
* Supplier reference code (internal only)
* Selected standard size, if applicable
* Custom width and height, if applicable
* Measurement unit
* Selected colour
* Quantity

Allow customers to request dimensions not listed in the standard catalogue. Add a visual summary before submission so customers can review their requirements.

### Customisation CTA

Use: `Customise This Mirror` or `Request a Custom Quote`. Never show a price calculator or estimated price.

---

## 11. COLLECTIONS PAGE

**Route:** `/collections`

Build a functional collection browsing experience. Include:

* Category navigation
* Search
* Desktop filter sidebar
* Mobile filter drawer
* Responsive product grid
* Empty state
* Clear filters action
* Enquiry CTA

### Search

Search by: Product name, Category, Shape, Style, Description.

### Filters

Use available product data: Category, Shape, Frame type, Mirror type, Customisation availability. Only show filters supported by actual catalogue data.

### Sorting

* Featured
* Name A–Z
* Name Z–A

Do not add price sorting. Product enquiry must pass the selected product information into the quote form.

---

## 12. CUSTOM QUOTE PAGE

**Route:** `/quote`

* **Heading:** `Let's Create Your Perfect Mirror.`
* **Description:** `Share your requirements with us. Tell us about your preferred mirror style, dimensions and installation needs, and our team can discuss your project.`

### Form Fields

**Customer Information:**

* Full name
* Mobile number
* Email address (optional)
* Customer type (`Individual`, `Interior Designer`, `Contractor`, `Business / Wholesale`, `Other`)

**Mirror Information:**

* Product selection (optional)
* Mirror category (`LED`, `Wavy`, `Round`, `Oval`, `Square`, `Rectangular`, `Arched`, `Window`, `Framed`, `Frameless`, `Decorative`, `Bathroom`, `Salon`, `Other`)
* Preferred shape
* Standard size or custom size
* Width
* Height
* Measurement unit
* Colour / frame finish
* Quantity
* Intended use (`Home`, `Bathroom / Washroom`, `Salon`, `Commercial`, `Other`)
* Installation required? (`Yes`, `No`, `Not Sure`)
* Additional requirements
* Reference image upload (optional)

### Form Behaviour

* Validate fields.
* Show clear inline error messages.
* Show loading state.
* Prevent duplicate submissions.
* Preserve customer input if submission fails.
* Display success only after confirmed backend submission.
* Provide a clear submission confirmation.
* Include a WhatsApp fallback.

Do not create fake success messages.

---

## 13. CONTACT PAGE

**Route:** `/contact`

Display:

> **Mirror Zone**\
> Contact Person: S.M MIKAT\
> Phone: +971 52 847 8251\
> Shop No. FAD06\
> Dragon Mart 1\
> Near FB Gate\
> Dubai, United Arab Emirates.

### Contact Options

* Click-to-call: `tel:+971528478251`
* WhatsApp: `https://wa.me/971528478251`
* Directions to showroom.
* Contact form.

### Contact Form Fields

* Full name
* Mobile number
* Email address
* Enquiry type (`Product Enquiry`, `Custom Mirror`, `Wholesale`, `Installation`, `Showroom Visit`, `Other`)
* Message

All submissions must use the backend.

---

## 14. SHOWROOM PAGE

**Route:** `/showroom`

* **Heading:** `Visit Mirror Zone in Dubai.`

Include:

* Showroom introduction
* Shop information
* Address
* Contact information
* WhatsApp CTA
* Call CTA
* Directions link
* Map embed or map link
* Relevant mirror imagery

Verify the correct shop location before embedding a map. Do not invent coordinates or opening hours.

---

## 15. BACKEND AND DATABASE IMPLEMENTATION

Implement a real backend using Next.js API routes and Supabase. The backend must be functional, secure, maintainable, and ready for production deployment.

### Supabase Database Tables

#### A. `products`

* `id`
* `name`
* `slug`
* `supplier_reference`
* `category`
* `shape`
* `description`
* `image_url`
* `available_sizes`
* `available_colours`
* `custom_size_available`
* `active`
* `created_at`
* `updated_at`

Supplier reference codes must not be presented as customer-facing product names.

#### B. `enquiries`

* `id`
* `enquiry_reference`
* `full_name`
* `mobile`
* `email`
* `customer_type`
* `enquiry_type`
* `product_id`
* `product_name_snapshot`
* `selected_standard_size`
* `custom_width`
* `custom_height`
* `measurement_unit`
* `shape`
* `colour`
* `quantity`
* `intended_use`
* `installation_required`
* `additional_requirements`
* `reference_image_url`
* `status`
* `created_at`
* `updated_at`

Use appropriate nullable fields where a customer does not provide optional information.

#### C. `enquiry_attachments`

* `id`
* `enquiry_id`
* `file_path`
* `file_name`
* `file_type`
* `file_size`
* `created_at`

Use appropriate relationships and foreign keys.

#### D. Optional `admin_users`

Only implement this if an admin dashboard is included. Use Supabase Auth rather than creating a custom password system.

### Enquiry Statuses

Support: `New`, `Contacted`, `In Progress`, `Quoted`, `Completed`, `Cancelled`.

### Backend API Endpoints

* **`POST /api/enquiries`**: Receive customer enquiries, validate submitted information, sanitize user input, verify product references, validate custom dimensions, save enquiries to Supabase, return a genuine success or error response.
* **`GET /api/products`**: Retrieve active products.
* **`GET /api/products/[slug]`**: Retrieve an individual product.
* If an upload endpoint is required, implement a secure upload route with file validation and access controls.

### Security Requirements

* Validate all form data on the server.
* Never trust frontend validation alone.
* Implement Supabase Row Level Security.
* Keep private credentials server-side.
* Prevent public access to customer enquiry records.
* Prevent unauthorized enquiry updates or deletions.
* Add rate limiting or appropriate spam protection.
* Validate upload MIME types and file extensions.
* Restrict upload size.
* Use secure file storage policies.
* Avoid exposing private customer information.
* Do not log sensitive customer details unnecessarily.

Anonymous customers must be able to submit enquiries, but must not be able to read other customers' enquiries. Admin access must require authentication and authorization.

### Reference Image Uploads

Allow optional customer reference image uploads. Support suitable image formats (`JPG / JPEG`, `PNG`, `WebP`). Validate file size and type on the server. Store images in Supabase Storage using appropriate storage policies and avoid publicly exposing private customer files unnecessarily.

If image upload configuration is unavailable, keep the form functional and clearly explain the required configuration. Do not pretend that uploads are working.

---

## 16. ADMIN DASHBOARD — OPTIONAL EXPANSION

Design the architecture so a private admin dashboard can be added without rebuilding the application.

If implementing it in the first version, create a protected route such as `/admin` with:

* Secure login
* Enquiry list
* Enquiry details
* Search enquiries
* Filter by status
* Update enquiry status
* View customer requirements
* View uploaded reference images through authorized access
* View product information
* Export enquiries if securely implemented

Only authenticated authorized administrators can access this dashboard. Do not expose customer records through public API endpoints.

---

## 17. WHATSAPP INTEGRATION

* **WhatsApp number:** `+971528478251`
* **Link:** `https://wa.me/971528478251`

Use contextual prefilled messages. For example, a product enquiry should include:

* Product name
* Selected size
* Custom dimensions, if applicable
* Measurement unit
* Colour
* Quantity

For a custom quote, include the customer's chosen requirements where appropriate. Never include any pricing information. Do not send a WhatsApp message automatically without the customer's action.

---

## 18. ENGLISH AND ARABIC SUPPORT

Implement full English and Arabic language support with a visible `EN / AR` toggle.

When **Arabic** is selected:

* Set document language to `ar` and direction to `rtl`.
* Use an appropriate Arabic font.
* Translate all interface text, forms, labels, buttons, errors, success messages, and product content.
* Use right-to-left layouts.
* Keep phone numbers and addresses readable.
* Preserve the selected language across navigation and refresh.

When **English** is selected:

* Set document language to `en` and direction to `ltr`.

Use logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start / end`). Do not implement RTL by simply reversing the page visually. Use a maintainable translation system rather than duplicating entire pages.

---

## 19. SEO AND LOCAL SEARCH

Optimise the website for relevant Dubai and UAE search terms:

* Custom Mirrors Dubai
* Custom Made Mirrors UAE
* Decorative Mirrors Dubai
* Wall Mirrors Dubai
* Bathroom Mirrors Dubai
* Backlit Mirrors Dubai
* Round Mirrors Dubai
* Wavy Mirrors Dubai
* Salon Mirrors Dubai
* Mirror Installation Dubai
* Wholesale Mirrors Dubai
* Mirror Shop Dragon Mart

Implement:

* Unique page titles & meta descriptions
* Semantic HTML & proper heading hierarchy
* Image alt text
* Open Graph metadata & canonical URLs
* Sitemap & `robots.txt`
* Clean URLs
* Structured data using verified business information only

Do not invent customer reviews, ratings, coordinates, business hours, or unsupported business claims. Make the Dragon Mart 1 location, shop number, contact number, and services easy to find.

---

## 20. PERFORMANCE AND ACCESSIBILITY

Implement:

* Responsive image optimisation & lazy loading below the fold
* Appropriate image formats & minimal layout shifts
* Efficient component rendering
* Semantic HTML, accessible labels, keyboard navigation, visible focus states
* Good colour contrast & reduced-motion support
* Accessible mobile navigation & clear validation/error messages

Test at screen widths: `1440px`, `1024px`, `768px`, `390px`, `360px` in both English and Arabic.

---

## 21. DEVELOPMENT WORKFLOW

1. **Phase 1 — Repository Audit:** Inspect existing framework, dependencies, folder structure, routes, components, styling, backend integrations, and existing functionality. Report findings before making major architectural changes.
2. **Phase 2 — Architecture:** Define application structure, page routes, component hierarchy, product data structure, Supabase schema, API endpoints, authentication/security approach, and environment variables.
3. **Phase 3 — Design:** Establish brand tokens, typography, header, hero, product cards, forms, responsive behaviour, and RTL/LTR behaviour.
4. **Phase 4 — Frontend Development:** Implement all requested pages and interactions.
5. **Phase 5 — Backend Development:** Implement Supabase connection, database schema, RLS policies, Enquiry API, Product API, custom-size data handling, image upload handling, form validation, and spam protection.
6. **Phase 6 — Integration:** Connect all forms and product enquiry flows to the backend. Verify product selections and custom dimensions carry into enquiry submissions.
7. **Phase 7 — Testing:** Test navigation, mobile menu, language switching, product search, filters, standard/custom size selection, form validation, backend submission, database storage, image uploads, WhatsApp/contact links, responsive layouts, RTL/LTR layouts, and security policies. Do not claim a test passed unless it was actually performed.
8. **Phase 8 — SEO and Performance:** Complete technical SEO, image optimisation, accessibility, and performance improvements.
9. **Phase 9 — Deployment:** Prepare for Vercel and Supabase deployment with environment variable list, database migration instructions, Supabase/Storage configuration, Vercel deployment instructions, domain configuration guidance, and production testing checklist.

---

## 22. ENVIRONMENT VARIABLES

Create a `.env.example` file including:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Only use the service-role key in secure server-side code where genuinely necessary. Do not commit real credentials to GitHub. Clearly document how to configure each variable.

---

## 23. STRICT BUSINESS RULES

These rules must never be violated:

 1. Never display product prices.
 2. Never add pricing to product descriptions.
 3. Never add price estimates or price ranges.
 4. Never create a price calculator.
 5. Never add cart, checkout, or payment functionality.
 6. Never invent product specifications.
 7. Never invent business information.
 8. Never invent customer reviews or ratings.
 9. Never claim a form works unless it is connected to a functioning backend.
10. Never show a success message before confirmed submission.
11. Never expose private customer enquiries.
12. Never invent supplier product dimensions or measurement units.
13. Allow customers to request custom dimensions.
14. Keep the website focused on enquiries, quotations, and customer communication.

The website must not contain prices anywhere, including hidden metadata, SEO content, WhatsApp messages, database-driven public product content, or structured data.

---

## 24. FINAL DELIVERY REQUIREMENTS

When development is complete, provide a final report containing:

 1. Completed pages and routes.
 2. Technologies used.
 3. Frontend architecture.
 4. Backend architecture.
 5. Supabase database tables.
 6. API endpoints.
 7. Custom-size functionality.
 8. Product catalogue implementation.
 9. English and Arabic support.
10. Security and RLS implementation.
11. Forms and enquiry workflow.
12. Image upload functionality.
13. Tests actually performed and their results.
14. Remaining limitations.
15. Required environment variables.
16. Local development commands.
17. Deployment instructions.

Provide exact commands to run the project locally. If any feature requires external credentials or configuration, identify it clearly. Do not leave fake buttons, broken links, placeholder forms, or simulated backend functionality.

---

## FINAL INSTRUCTION

Build Mirror Zone as a premium, modern, bilingual mirror business website with a real enquiry backend. Prioritise visual quality, product photography, customer experience, custom-size requests, secure enquiry management, responsive design, and maintainable code.

Start by auditing the existing repository. Then present the implementation plan and proceed phase by phase. Make sensible implementation decisions without repeatedly asking questions about minor details. Ask only when essential business information is missing or a decision could materially affect the finished product.

The final result must be a functional, production-ready website—not just a homepage design or frontend demo.