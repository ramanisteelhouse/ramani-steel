# Database — ramanisteel.com

Status: **Proposal.** No migration has been written or applied. Last updated 2026-08-31.

> **The live project `fzrnezhbfyrpvudlsqny` is not touched by any of this.** It serves
> nickelbusbar.com and holds 22 enquiries, 13 quote requests and 2,232 visitor rows. This schema
> targets a **new** Supabase project in the same organization. See `ARCHITECTURE.md` §5.

Postgres 17 on Supabase. Every table has RLS enabled. `citext` for slugs and emails.

---

## Design principles

1. **Content lives in the database, not in components.** A new grade is a row, never a deploy.
2. **Many-to-many where reality is many-to-many.** A product serves several industries; an industry
   uses several products. Join tables, not arrays, so both directions are queryable and indexable.
3. **Specifications are rows, not a blob.** A spec table renders as a table and stays comparable
   across products. Free-text JSON would make the "compare two grades" feature impossible later.
4. **Nothing implies a price.** No `price`, no `stock`, no `Offer` schema, because none of it is
   verified. Availability is an enum with `[CONTENT REQUIRED]` as the default.
5. **SEO fields are first-class columns**, so the admin can edit them without a developer.

---

## Core content

### `product_categories`
Self-referencing to give one level of nesting (Nickel Alloys → Inconel).

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `parent_id` | uuid FK → self, null | One level only, enforced in app logic |
| `name`, `slug` | text, citext unique | |
| `summary` | text | Short intro shown on the listing |
| `body` | text | Long-form, markdown |
| `hero_image_id` | uuid FK → `media` | |
| `sort_order` | int | |
| `status` | enum `draft`/`published` | |
| SEO block | see below | |

### `products`
One row per **sellable grade in the catalogue**, e.g. Inconel 625, Titanium Grade 5.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `category_id` | uuid FK | |
| `name`, `slug` | text, citext unique | |
| `grade_designation` | text | "625" |
| `uns_number` | text null | "N06625" |
| `astm_standards` | text[] | "ASTM B443", "ASTM B446" |
| `trademark_owner` | text null | Set when the name is a third party's mark, drives the ® and the disclaimer |
| `summary` | text | 1–2 sentences, used in cards and meta fallback |
| `body` | text | Markdown |
| `availability` | enum | `ex_stock` / `indent` / `on_request` — default `on_request` |
| `moq_note` | text null | `[CONTENT REQUIRED]` until supplied |
| `lead_time_note` | text null | Same |
| `is_featured` | bool | |
| `status` | enum | |
| SEO block | see below | |

### `product_forms`
The forms a given grade is actually available in. This is a real buying filter and it belongs in the
database, not in prose.

`id`, `product_id` FK, `form` (enum: sheet, plate, coil, round_bar, flat_bar, pipe, tube, wire,
strip_coil, busbar, powder), `size_range` text null, `notes` text null.

### `product_specifications`
`id`, `product_id` FK, `group` text ("Chemical composition", "Mechanical"), `label`, `value`,
`unit` null, `standard_ref` null, `sort_order`.

Renders directly as the responsive spec table. Every row should be traceable to a standard.

### `product_images`
`id`, `product_id` FK, `media_id` FK, `alt_text` **not null**, `is_primary`, `sort_order`.

`alt_text` is not nullable on purpose — an image cannot be added without one.

### `industries`, `applications`
Same shape as categories: `name`, `slug`, `summary`, `body`, `hero_image_id`, SEO block, `status`.

### Join tables
`product_industries`, `product_applications`, `industry_applications`, `product_related`
(with `relation_type`: alternative / complementary / upgrade).

These drive the internal linking system in `SEO_STRATEGY.md` §5.

---

## Content and resources

### `blog_posts`
`id`, `title`, `slug`, `excerpt`, `body` markdown, `cover_media_id`, `cover_alt`, `author_id` FK,
`category_id` FK → `blog_categories`, `status`, `published_at`, `updated_at`, `faq_items` jsonb
(array of `{question, answer}`, checked), SEO block.

`faq_items` and the alt-text/1000px convention are carried over from the sibling schema, which
already got these right.

### `blog_categories`, `authors`
`authors` carries `name`, `role`, `bio`, `avatar_media_id`, `linkedin_url` — real named authorship is
an E-E-A-T signal and the group has real people to attribute to.

### `faqs`
`id`, `question`, `answer`, `scope` enum (`global`/`product`/`category`/`industry`), `scope_id` uuid
null, `sort_order`, `status`. Feeds both the on-page accordion and FAQPage JSON-LD.

### `downloads`
`id`, `title`, `description`, `media_id`, `kind` enum (`catalogue`/`datasheet`/`certificate`),
`requires_lead` bool, `status`. When `requires_lead` is true the file is behind the quote form.

### `certifications`
`id`, `name`, `issuing_body`, `certificate_number`, `valid_from`, `valid_until`, `media_id`, `status`.

**Seeded empty.** Nothing renders on the Quality page until real certificates exist.

---

## Leads

### `inquiries`
The single lead table. One row per submission, whatever form produced it.

| Column | Notes |
|---|---|
| `id`, `created_at` | |
| `kind` | enum `quote` / `contact` / `download` / `product_enquiry` |
| `full_name`, `company`, `email`, `phone`, `country` | Required set |
| `product_id` null, `product_name_text` | Both, so the lead survives a product being deleted |
| `quantity`, `specification`, `application`, `message` | |
| `attachment_media_id` null | |
| **Context** | `source_path`, `referrer`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `user_agent`, `visitor_id` |
| `status` | enum `new`/`contacted`/`qualified`/`won`/`lost`/`spam` |
| `internal_notes` | Admin-only |

### `crm_lead_sync`
Outbox: `external_id` unique, `source`, `source_id`, `payload` jsonb, `status`, `attempts`,
`last_error`, `next_attempt_at`, `delivered_at`. Same pattern as the sibling — a CRM outage must
never lose a lead.

### `visitor_logs`, `call_clicks`
Kept compatible with the sibling's columns so the sales team's existing reporting still works.

---

## Site configuration

- **`site_settings`** — singleton row: contact details, WhatsApp number, addresses, social links,
  GST/CIN, default OG image. Everything in the header and footer is editable without a deploy.
- **`navigation`** — `label`, `href`, `parent_id`, `sort_order`, `is_visible`.
- **`redirects`** — `from_path` unique, `to_path`, `status_code` (301/410), `is_active`. Read at
  build time into `next.config.ts`. **This is what preserves the legacy `.html` rankings.**
- **`media`** — `id`, `storage_path`, `width`, `height`, `mime`, `bytes`, `default_alt`, `caption`.
  Central so an image is uploaded once and reused.
- **`testimonials`** — seeded empty, `consent_reference` required. No testimonial renders without
  recorded permission.

---

## The SEO block (repeated on every indexable entity)

`meta_title`, `meta_description`, `og_title`, `og_description`, `og_image_media_id`,
`canonical_override` null, `noindex` bool default false, `keywords` text[].

All nullable. A typed builder in `lib/seo/` falls back to `name` + `summary` so a page can never ship
with an empty title, and a uniqueness check in CI catches duplicates before deploy.

---

## RLS policy shape

| Table group | anon | authenticated admin |
|---|---|---|
| Published content | `SELECT` where `status = 'published'` | full |
| Draft content | none | full |
| `inquiries` | **none** — inserts happen server-side with the service role | full |
| `site_settings`, `navigation`, `redirects` | `SELECT` | full |
| `media` | `SELECT` | full |

The anon key never has an `INSERT` grant anywhere. Every write path is a Server Action.

---

## Indexes

Slug unique indexes on every addressable entity; FK indexes on all join tables;
`inquiries (created_at desc)`, `inquiries (status)`; `blog_posts (status, published_at desc)`;
`redirects (from_path)`; GIN on `products.astm_standards`.

---

## Seeding

Seed data comes only from `BUSINESS_REQUIREMENTS.md` §1 — the brochure grade tables, forms,
processing list and industries. `certifications`, `testimonials`, and every `moq_note` /
`lead_time_note` seed as null or `[CONTENT REQUIRED]`.
