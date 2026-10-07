# Architecture — ramanisteel.com

Status: **Proposal, awaiting approval.** No implementation has started. Last updated 2026-08-31.

---

## 0. The thing that changes everything: this site is not alone

Discovery turned up two sibling properties already owned by the group, both live, both indexed.
This is the single most important input to the architecture, so it comes first.

| Property | Repo | Stack | What it owns today |
|---|---|---|---|
| **www.nickelsheets.com** | `Nickel-Sheets-Website` | Jekyll, ~750 hand-written HTML pages, GitHub Pages | Encyclopedic **alloy grade pages** — 904L, AL-6XN, Alloy 20/28/31/926, duplex, cobalt, titanium, powder, fittings |
| **www.nickelbusbar.com** | `Nickel-Busbar-Web` | Vite + React 19 SPA + Express, Supabase, Vercel | **Nickel strips and busbars** for Li-ion packs. 17 products, 21 published articles, live enquiry flow |
| **www.ramanisteel.com** | *(this repo — empty)* | Legacy static HTML by Mesotek | The parent brand. Currently the weakest of the three. |

Note that nickelsheets.com is an **Aurico Alloys LLP** property, not a Ramani Steel House one, but it
is built and operated by the same people and it already ranks for the alloy-grade queries.

### The risk this creates

The Master Prompt asks for `/products/[grade]` pages across the full alloy range. Building those
here would put ramanisteel.com into **direct keyword competition with nickelsheets.com** on roughly
750 existing pages, and with nickelbusbar.com on the entire nickel-strip and busbar cluster. Two of
the group's own domains would split link equity and clicks on the same query, and Google would pick
one — probably the incumbent with the older, denser content.

That is a business problem, not just an SEO one, and it cannot be resolved by a developer. It is
**Decision A** in section 11 and it gates Phase 3 onward.

### The recommended resolution (pending approval)

Position ramanisteel.com as the **parent stockholding and supply authority**, and let the satellites
keep the grade-level long tail:

- ramanisteel.com wins on **who you buy from**: the 53-year importer and stockholder, the NSSC/Nippon
  partnership, the physical stock and processing capability, the industries served, the enquiry path.
- Grade pages here answer a **supply** question ("who stocks Inconel 625 plate in India, in what
  forms and sizes, how fast"), not a **metallurgy** question ("what is Inconel 625"). The metallurgy
  question is already answered on nickelsheets.com and should be linked to, not duplicated.
- Cross-domain links are explicit and descriptive in both directions. No cross-domain canonicals —
  they are different companies and different intents.

This gives three non-overlapping properties instead of three competing ones.

---

## 1. Current project structure

```
C:\Users\ADMIN\OneDrive\Documents\GitHub\ramani-steel\
└── (empty — not a git repository)
```

Nothing to migrate, nothing to preserve, no legacy stack constraint. The remote
`github.com/ramanisteelhouse/ramani-steel.git` returns "Repository not found" — it either does not
exist yet or is private and the local git has no credentials for it. See Risk R7.

---

## 2. Recommended tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15, App Router** | Real SSG/ISR per route. See the note below. |
| Language | **TypeScript** (strict) | Matches both sibling repos |
| UI | **React 19** | Matches `Nickel-Busbar-Web` |
| Styling | **Tailwind CSS v4** | Matches `Nickel-Busbar-Web`; no new vocabulary for the team |
| Database | **Supabase Postgres** — new project | See section 5 |
| Auth (admin only) | **Supabase Auth** + RLS | Replaces the hand-rolled JWT/bcrypt scheme on the sibling |
| Storage | **Supabase Storage** | Product images, certificates, datasheets |
| Forms | Browser → Postgres function `submit_enquiry()` | Validation and rate limiting live in the database (migration 0005), the only write the public key has. Originally Server Actions; changed when hosting moved to GitHub Pages, which has no server |
| Email | **Resend** (provider-agnostic adapter) | Transactional; swap by changing one module |
| Hosting | **GitHub Pages** (static export) + GoDaddy DNS | No hosting company in the path: code, build and hosting are all GitHub. See `DEPLOYMENT.md` |
| Testing | **Vitest** + **Playwright** | Playwright already used on the sibling |

### Why Next.js rather than copying the sibling's Vite + Express SPA

`Nickel-Busbar-Web` is a client-rendered SPA, and it carries a file called `seoSnapshot.ts` — a
hand-maintained crawler-snapshot layer that exists purely to serve HTML to search engines that the
SPA cannot. That is a workaround for the absence of server rendering, and it is a permanent
maintenance tax: every new page type needs snapshot support or it ships invisible to Google.

For a site whose entire purpose is organic B2B discovery, server-rendered HTML should be the default,
not a bolt-on. Next.js App Router gives static generation per route with incremental revalidation,
which removes `seoSnapshot.ts`, removes the custom Express server, removes `react-helmet-async` (the
Metadata API replaces it), and removes the separate sitemap generator script. Fewer moving parts than
the sibling, not more.

The trade-off is honest: it is a **different** stack from `Nickel-Busbar-Web`, so the two repos will
not be identical. React, TypeScript, Tailwind and Supabase all carry over, so the transferable
knowledge is most of the surface area. If matching the sibling exactly is worth more than removing
the snapshot layer, that is **Decision C** in section 11.

### Dependencies deliberately excluded

No component library (Tailwind is enough for this design language), no state manager (server
components hold the data), no animation library beyond CSS, no ORM (Supabase client plus SQL is
sufficient at this size), no CMS platform (the admin covers it).

---

## 3. Frontend architecture

```
src/
├── app/
│   ├── (marketing)/            # public site, statically generated
│   │   ├── page.tsx                        # home
│   │   ├── about/ quality/ infrastructure/
│   │   ├── products/
│   │   │   ├── page.tsx                    # all categories
│   │   │   ├── [category]/page.tsx         # e.g. /products/nickel-alloys
│   │   │   └── [category]/[product]/page.tsx
│   │   ├── industries/[industry]/page.tsx
│   │   ├── applications/[application]/page.tsx
│   │   ├── resources/
│   │   │   ├── blog/[slug]/page.tsx
│   │   │   ├── technical/[slug]/page.tsx
│   │   │   ├── faqs/ downloads/
│   │   ├── contact/ request-quote/
│   │   └── legal/{privacy,terms,cookies}/
│   ├── admin/                  # authenticated, noindex, dynamic
│   ├── api/                    # webhooks and revalidation only
│   ├── sitemap.ts  robots.ts  not-found.tsx  error.tsx
├── components/
│   ├── ui/                     # Button, Card, Table, Input, Badge, Alert
│   ├── layout/                 # Header, Nav, Footer, Breadcrumbs, MobileNav
│   ├── product/                # SpecTable, ProductCard, GradeChips, FormsList
│   ├── lead/                   # QuoteForm, EnquiryButton, WhatsAppCta, StickyContactBar
│   └── seo/                    # JsonLd, Breadcrumb schema helpers
├── lib/
│   ├── supabase/               # server.ts, client.ts, admin.ts (service role, server-only)
│   ├── seo/                    # metadata builders, schema builders
│   ├── email/                  # provider adapter
│   ├── validation/             # Zod schemas shared by form and server action
│   └── analytics/              # typed event helpers
└── content/                    # MDX for legal pages only
```

**Server components by default.** Client components are limited to the mobile nav, the quote form,
filter controls and the search box. Everything else ships zero JavaScript.

---

## 4. Rendering strategy

| Route | Mode | Reason |
|---|---|---|
| Home, About, Quality, Infrastructure, legal | Static | Rarely changes |
| Product categories and products | **ISR**, revalidate 1h + on-demand tag revalidation from admin | Content-managed, must be instantly updatable |
| Industries, applications | ISR | Same |
| Blog and technical articles | ISR | Same |
| Search, filtered listings | Dynamic, `noindex` | Never indexable — see SEO_STRATEGY.md |
| Admin | Dynamic, `noindex`, auth-gated | — |

Publishing from the admin calls `revalidateTag()` so a content edit is live in seconds without a
rebuild.

---

## 5. Database architecture

**Recommendation: a new, dedicated Supabase project.** Full schema in `DATABASE.md`.

The existing project `fzrnezhbfyrpvudlsqny` ("RamaniSteel's Project") is **already in production
serving nickelbusbar.com**, and it holds real business data:

- 17 products, all nickel strips and busbars — 3 categories
- 21 published blog posts
- **22 product enquiries, 13 quote requests, 17 call clicks — real, unreplaceable leads**
- 2,232 visitor log rows

Reusing it would mean either mixing a full alloy catalogue into a schema shaped for battery strips,
or running two sites off one `products` table with no tenant column. Either way, a migration mistake
on this project destroys live sales leads. A separate project costs nothing extra on the same
organization and removes that entire class of risk.

Two things in that existing schema should **not** be carried across:

1. `public.users` stores a **plaintext `password` column** and duplicates `auth.users` (which has 0
   rows). The new build uses Supabase Auth so credentials are never in an application table.
2. `orders` / `order_items` / `cart_items` model a webshop. This site is quote-driven; a cart is the
   wrong primitive and invites publishing prices that are not verified.

> Neither of those is a criticism of the sibling site's current behaviour, and nothing here proposes
> changing it. Flagging the plaintext-password column because it is live now and worth a separate look.

---

## 6. Lead management architecture

```
Visitor → form (client validation)
        → Server Action (Zod re-validation, honeypot + rate limit)
        → insert into inquiries (service role, RLS closed to anon)
        → enqueue crm_lead_sync row
        → send sales notification email
        → return success state
```

Every enquiry captures context automatically: source page, product, referrer, UTM parameters,
timestamp, and a coarse device hint. Nothing is trusted from the client except the declared fields.

`crm_lead_sync` is carried over conceptually from the sibling — an outbox table with
`status`/`attempts`/`next_attempt_at` so a CRM outage never loses a lead.

---

## 7. SEO architecture

Summarized here, detailed in `SEO_STRATEGY.md`.

- Metadata built per route via the Next Metadata API from DB fields, with a typed builder so no page
  can ship a duplicate or empty title.
- `generateStaticParams` over DB rows — every product, industry and article is a real static URL.
- `sitemap.ts` reads the DB, so the sitemap cannot drift from what exists.
- JSON-LD: Organization and WebSite site-wide; Product (no `Offer` — prices are not verified);
  BreadcrumbList; FAQPage where real FAQs exist; Article on posts.
- 301 redirect map from the legacy `.html` URLs (`stainless.html`, `titanium.html`,
  `round-bars.html`, and the rest) to the new structure, held in `redirects` and emitted from
  `next.config.ts`. **This is not optional** — the legacy URLs carry whatever authority the domain has.
- Filtered and paginated listing URLs are `noindex, follow` to prevent an index-bloat explosion.

---

## 8. Security architecture

| Concern | Measure |
|---|---|
| Public writes | None. All writes go through Server Actions; anon key has no insert grant. |
| RLS | Enabled on every table. Public read only on published content. |
| Service role key | Server-only module, never imported into a client component. |
| Input | Zod on the server, independent of client validation. |
| Spam | Honeypot + timing check + per-IP rate limit; Turnstile if abuse appears. |
| Admin | Supabase Auth, allowlisted emails, `admin` role claim checked in middleware. |
| Uploads | Admin-only, MIME and size validated, served from Storage. |
| Headers | CSP, HSTS, X-Frame-Options, Referrer-Policy via middleware. |
| Secrets | GitHub Actions secrets/variables. The static site holds no secret: the browser only ever has the public (anon) key, which the database restricts. |

---

## 9. Analytics architecture

GA4 plus Search Console, with typed event helpers so event names cannot drift: `quote_submitted`,
`enquiry_submitted`, `whatsapp_click`, `phone_click`, `email_click`, `catalogue_download`.
First-party `visitor_logs` and `call_clicks` mirror the sibling so the sales team keeps the reporting
it already reads. No event fires unless the user actually performed the action.

---

## 10. Deployment architecture

GitHub Actions builds the static export and publishes it to a GitHub Pages repository; the domain is a
GoDaddy DNS record pointing at it. See `DEPLOYMENT.md` for setup, going live and the trade-offs of a
static host. Supabase migrations are SQL files in `supabase/migrations/`, applied by hand in the SQL
editor. Rollback is re-running the workflow on an earlier commit.

---

## 11. Decisions needed before Phase 3

| # | Decision | Default if unanswered |
|---|---|---|
| **A** | **Positioning versus nickelsheets.com and nickelbusbar.com** — parent-authority split (recommended) or full overlapping catalogue? | Parent-authority split |
| **B** | New Supabase project (recommended) or reuse the live one? | New project |
| **C** | Next.js (recommended) or match the sibling's Vite + Express SPA? | Next.js |
| **D** | Is Pipe Fittings a real product line? | Excluded until confirmed |
| **E** | Does the site need the ~15 `[CONTENT REQUIRED]` items before launch, or does it launch without a Quality page? | Build the page, gate it behind real certificates |

---

## 12. Risks

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| **R1** | **Keyword cannibalization** with the group's own two domains | High — could suppress all three | Decision A. Distinct intent per property, cross-links, no duplicated grade copy. |
| **R2** | Migrating off legacy `.html` URLs without redirects | High — loses existing rankings | Crawl the live site first, build a complete 301 map, verify in Search Console. |
| **R3** | Accidental damage to the live nickelbusbar Supabase project | Severe — real leads lost | Separate project. No migration is run against `fzrnezhbfyrpvudlsqny`. |
| **R4** | Thin auto-generated grade pages | High — Google treats the site as low quality | Only publish a grade page when it has genuinely unique stock/form/size content. |
| **R5** | Missing certifications and MOQ/lead-time data | Medium — weak conversion, thin Quality page | Blocking list in `BUSINESS_REQUIREMENTS.md`. |
| **R6** | Trademark usage (Inconel, Hastelloy, Monel, Incoloy, Nimonic) | Medium — legal | ® on first use, disclaimer in the footer, per the standing marketing rule. |
| **R7** | The GitHub remote does not resolve | Low — blocks push | Confirm the repo exists and that this machine has access. |
| **R8** | Plaintext `password` column live on the sibling project | Medium — security | Out of scope here; flagged for a separate look. |
| **R9** | Single-domain contact data drift (Akshay's mobile) | Low — but publishes a wrong number | Confirm before launch. |
