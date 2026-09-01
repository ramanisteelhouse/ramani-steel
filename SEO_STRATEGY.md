# SEO Strategy — ramanisteel.com

Status: **Proposal.** Last updated 2026-08-31.

Read `ARCHITECTURE.md` §0 first. The group owns three domains competing for overlapping queries, and
that constraint shapes everything below.

---

## 1. Positioning: what this domain is allowed to rank for

| Property | Owns | Intent |
|---|---|---|
| nickelsheets.com | ~750 alloy grade pages | "what is Alloy 20", "AL-6XN properties" — **metallurgy** |
| nickelbusbar.com | Nickel strips, busbars, 21 articles | "18650 nickel strip", "H-type busbar" — **battery components** |
| **ramanisteel.com** | Stockholding, supply, capability, brand | "nickel alloy stockist Mumbai", "Inconel 625 plate supplier India" — **who you buy from** |

The line to hold: this site answers **supply** questions, the satellites answer **product** questions.
A page here about Inconel 625 covers what forms and sizes are stocked, which standards are supplied
against, which industries buy it and how to get a quote. It does **not** re-explain the alloy's
chemistry — it links to the satellite for that.

If a page here cannot say something the satellites do not already say, it should not exist.

---

## 2. Keyword clusters

### Transactional (highest priority — these convert)
- `[grade] supplier in India`, `[grade] stockist Mumbai`, `[grade] importer India`
- `[grade] [form] supplier` — e.g. "Inconel 625 plate supplier"
- `nickel alloy stockholder India`, `titanium supplier Mumbai`
- `buy [grade] [form]`, `[grade] distributor India`
- `Nippon Steel stainless plate India` — **an uncontested term the partnership uniquely earns**

### Commercial investigation
- `[grade] specifications`, `[grade] equivalent grades`, `[grade] vs [grade]`
- `best nickel alloy supplier India`, `stainless steel stockist with test certificates`
- `[industry] material supplier` — e.g. "aerospace alloy supplier India"

### Informational (support only — mostly ceded to nickelsheets.com)
- `[grade] applications`, `[grade] standards`, `what is [grade]`
- Build these here **only** where the satellites have no page and the query has clear buying intent.

### Local and export
- `steel stockist C.P. Tank Road Mumbai`, `metal supplier Mumbai 400004`
- `[grade] exporter India`, `nickel alloy export from India`

---

## 3. Page structure

```
/                                   Home
/about                              52 years, family partnership, NSSC/Nippon partnership
/quality                            Certifications, test certificate policy   [gated on real certs]
/infrastructure                     Presses, tool room, processing, warehouse
/products                           All categories
  /products/pure-nickel
  /products/nickel-alloys           → inconel / incoloy / monel / hastelloy / nimonic
  /products/titanium
  /products/stainless-steel
  /products/duplex-super-duplex
  /products/6mo-stainless
  /products/special-stainless
  /products/busbars
  /products/[category]/[grade]      e.g. /products/nickel-alloys/inconel-625
/industries/[industry]              8 real industries from the brochure
/applications/[application]         Only where genuinely distinct from industries
/resources
  /resources/blog/[slug]
  /resources/technical/[slug]       Grade equivalence, pipe chart, composition tables
  /resources/faqs
  /resources/downloads              Catalogue, datasheets
/contact
/request-quote
/privacy  /terms  /cookies
```

**Page-count discipline.** Roughly 60 categories, grades and industries multiply into thousands of
`[grade] × [form] × [location]` permutations. Those pages are **not** being built. A URL exists only
when a human can state what is uniquely on it. Programmatic location pages in particular are the
fastest way to earn a thin-content problem and are excluded.

### Existing content to migrate
`Z:\Marketing & Intro\Marketing\ramani-steel-house\output\` holds **28 researched content packages**
(research notes, scripts, social copy, thumbnails, video) covering titanium Gr2 vs Gr5, SS304 vs 316,
duplex applications, Hastelloy C276, Inconel 625, Monel, Nickel 200/201, Incoloy 825, Nimonic, 6Mo,
17-4PH vs 15-5PH, 321H/347H, and nine metal powders. That is a genuine, already-fact-checked article
pipeline — and each package has a video, which makes each post a VideoObject candidate too.

> Check each against nickelbusbar.com's 21 published posts before republishing. The busbar-cutting
> and nickel-strip topics overlap and belong to the satellite.

---

## 4. Technical SEO

| Item | Implementation |
|---|---|
| Titles / descriptions | Typed builder from DB fields; CI fails the build on a duplicate or empty title |
| Canonicals | Self-referencing by default, `canonical_override` per row |
| Sitemap | `app/sitemap.ts` generated from the DB — cannot drift |
| robots.txt | `app/robots.ts`; disallows `/admin`, `/api`, search and filter URLs |
| Filters / pagination | `noindex, follow`; `rel=prev/next` not used (deprecated); filters use query params, never crawlable paths |
| Breadcrumbs | On every page below the top level, with BreadcrumbList schema |
| 404 / 410 | Custom 404; `410` supported in `redirects` for genuinely removed pages |
| Images | `next/image`, AVIF/WebP, descriptive filenames, mandatory alt |
| Core Web Vitals | Static/ISR HTML, near-zero client JS, `next/font`, explicit image dimensions |
| llms.txt | Carried over from the sibling — useful for AI answer engines |

### Legacy URL redirects (mandatory before launch)

The current site is static HTML by Mesotek. These URLs hold whatever authority the domain has and
**must** 301 to the new structure:

| Legacy | New |
|---|---|
| `/stainless.html` | `/products/stainless-steel` |
| `/duplex.html` | `/products/duplex-super-duplex` |
| `/Nickel_Alloys.html` | `/products/nickel-alloys` |
| `/titanium.html` | `/products/titanium` |
| `/coil.html` | `/products?form=coil` → landing page |
| `/sheets-plates.html` | `/products?form=sheet-plate` → landing page |
| `/round-bars.html` | `/products?form=round-bar` → landing page |
| `/pipes-tubes.html` | `/products?form=pipe-tube` → landing page |
| `/strips-busbars.html` | `/products/busbars` |
| `/scrap.html` | `[DECISION]` — is scrap still a line? |
| `/quality.html`, `/certificates.html` | `/quality` |
| `/enquiry.html` | `/request-quote` |
| `/contact.html` | `/contact` |
| Tech Info pages (6) | `/resources/technical/[slug]` |

> This table is from a single fetch of the live site's navigation. **Crawl the full live site before
> launch** — there will be URLs the navigation does not expose, and every one of them needs a rule.
> The form-based rows above need real landing pages, not query strings, if they currently rank.

---

## 5. Internal linking

Each relationship is a real join table, so links are generated, not hand-maintained:

```
Product  → its category, its forms, its industries, its applications
         → related products (alternative / complementary / upgrade)
         → technical articles that mention it
Industry → the products it consumes → applications
Article  → the products it discusses (contextual, in-body)
Category → child categories → featured products
```

Anchor text is always descriptive: "Inconel 625 plate and sheet stock", never "click here" or
"read more".

### Cross-domain
Descriptive, reciprocal, and honest about what each domain is. From a grade page here to the
satellite's metallurgy page; from the satellite back to the stockist. No cross-domain canonicals —
these are separate companies with separate intents, and a canonical would hand the ranking away.

---

## 6. Structured data

| Schema | Where | Constraint |
|---|---|---|
| Organization | Site-wide | Real address, phone, `sameAs` when social profiles are supplied |
| WebSite | Site-wide | With SearchAction once search ships |
| BreadcrumbList | All nested pages | |
| Product | Grade pages | **No `Offer`, no `AggregateRating`, no `review`** — no verified price, no real reviews |
| FAQPage | Where real FAQs exist | Never invented to earn the rich result |
| Article | Blog and technical | Real author, real dates |
| VideoObject | Posts with a video from the content pipeline | |
| LocalBusiness | Contact page | Real Mumbai address |

Nothing gets emitted that the visible page does not also show.

---

## 7. Measurement

Search Console and GA4 from day one. Baseline the legacy site's Search Console data **before**
cutover so the migration can be judged. Watch weekly for the first 8 weeks: coverage errors,
redirect chains, and — specifically — whether any query starts flipping between ramanisteel.com and
nickelsheets.com, which is the early signal that Decision A needs revisiting.
