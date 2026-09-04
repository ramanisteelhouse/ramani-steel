-- =====================================================================
-- Ramani Steel House — full schema bootstrap
--
-- Run this ONCE, in the Supabase SQL Editor, against project
--   xjxrxzzgdsvzvikzdjov
--
-- It is migrations 0001 + 0002 + 0003 concatenated in order. It creates
-- the schema, enables RLS on every table, and seeds the catalogue.
--
-- FOR A FRESH DATABASE ONLY. Project xjxrxzzgdsvzvikzdjov has already had this
-- applied (2026-09-03); re-running it there will fail on existing objects.
-- To bring an already-seeded database up to date, run the numbered migrations
-- in supabase/migrations/ that are newer than the last one applied.
--
-- Runs in one transaction, so a failure rolls back and is safe to retry.
-- =====================================================================

begin;


-- ============ 0001_initial_schema.sql ============

-- Ramani Steel House — initial schema
-- Target: a NEW Supabase project. Never run against fzrnezhbfyrpvudlsqny (live nickelbusbar.com).

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type content_status as enum ('draft', 'published', 'archived');
create type availability   as enum ('ex_stock', 'indent', 'on_request');
create type product_form   as enum (
  'sheet', 'plate', 'coil', 'round_bar', 'flat_bar',
  'pipe', 'tube', 'wire', 'strip_coil', 'busbar', 'powder'
);
create type inquiry_kind    as enum ('quote', 'contact', 'download', 'product_enquiry');
create type inquiry_status  as enum ('new', 'contacted', 'qualified', 'won', 'lost', 'spam');
create type download_kind   as enum ('catalogue', 'datasheet', 'certificate', 'other');
create type faq_scope       as enum ('global', 'product', 'category', 'industry');
create type relation_type   as enum ('alternative', 'complementary', 'upgrade');

-- ---------------------------------------------------------------------------
-- Media (upload once, reference everywhere)
-- ---------------------------------------------------------------------------

create table media (
  id            uuid primary key default gen_random_uuid(),
  storage_path  text not null unique,
  mime          text not null,
  bytes         bigint,
  width         int,
  height        int,
  default_alt   text not null,          -- never nullable: no image without alt text
  caption       text,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------------

create table product_categories (
  id             uuid primary key default gen_random_uuid(),
  parent_id      uuid references product_categories(id) on delete set null,
  name           text not null,
  slug           citext not null unique,
  summary        text,
  body           text,
  hero_image_id  uuid references media(id) on delete set null,
  sort_order     int not null default 0,
  status         content_status not null default 'draft',
  -- SEO block
  meta_title          text,
  meta_description    text,
  og_title            text,
  og_description      text,
  og_image_media_id   uuid references media(id) on delete set null,
  canonical_override  text,
  noindex             boolean not null default false,
  keywords            text[],
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table products (
  id                uuid primary key default gen_random_uuid(),
  category_id       uuid not null references product_categories(id) on delete restrict,
  name              text not null,
  slug              citext not null unique,
  grade_designation text,
  uns_number        text,
  astm_standards    text[],
  -- Set when the product name is a third party's registered mark (Inconel, Hastelloy, ...).
  -- Drives the (R) marker and the footer disclaimer. See BUSINESS_REQUIREMENTS.md §3.6.
  trademark_owner   text,
  summary           text,
  body              text,
  availability      availability not null default 'on_request',
  moq_note          text,   -- null until the business supplies it; never invented
  lead_time_note    text,   -- same
  is_featured       boolean not null default false,
  sort_order        int not null default 0,
  status            content_status not null default 'draft',
  meta_title          text,
  meta_description    text,
  og_title            text,
  og_description      text,
  og_image_media_id   uuid references media(id) on delete set null,
  canonical_override  text,
  noindex             boolean not null default false,
  keywords            text[],
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table product_forms (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  form        product_form not null,
  size_range  text,
  notes       text,
  sort_order  int not null default 0,
  unique (product_id, form)
);

create table product_specifications (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  spec_group    text not null default 'General',
  label         text not null,
  value         text not null,
  unit          text,
  standard_ref  text,   -- every row should trace to a published standard
  sort_order    int not null default 0
);

create table product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  media_id    uuid not null references media(id) on delete restrict,
  alt_text    text not null,
  is_primary  boolean not null default false,
  sort_order  int not null default 0
);

-- At most one primary image per product
create unique index product_images_one_primary
  on product_images (product_id) where is_primary;

-- ---------------------------------------------------------------------------
-- Industries & applications
-- ---------------------------------------------------------------------------

create table industries (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           citext not null unique,
  summary        text,
  body           text,
  hero_image_id  uuid references media(id) on delete set null,
  sort_order     int not null default 0,
  status         content_status not null default 'draft',
  meta_title          text,
  meta_description    text,
  og_title            text,
  og_description      text,
  og_image_media_id   uuid references media(id) on delete set null,
  canonical_override  text,
  noindex             boolean not null default false,
  keywords            text[],
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table applications (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  slug           citext not null unique,
  summary        text,
  body           text,
  hero_image_id  uuid references media(id) on delete set null,
  sort_order     int not null default 0,
  status         content_status not null default 'draft',
  meta_title          text,
  meta_description    text,
  og_title            text,
  og_description      text,
  og_image_media_id   uuid references media(id) on delete set null,
  canonical_override  text,
  noindex             boolean not null default false,
  keywords            text[],
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Join tables drive the internal linking system (SEO_STRATEGY.md §5)
create table product_industries (
  product_id  uuid not null references products(id) on delete cascade,
  industry_id uuid not null references industries(id) on delete cascade,
  primary key (product_id, industry_id)
);

create table product_applications (
  product_id     uuid not null references products(id) on delete cascade,
  application_id uuid not null references applications(id) on delete cascade,
  primary key (product_id, application_id)
);

create table industry_applications (
  industry_id    uuid not null references industries(id) on delete cascade,
  application_id uuid not null references applications(id) on delete cascade,
  primary key (industry_id, application_id)
);

create table product_related (
  product_id  uuid not null references products(id) on delete cascade,
  related_id  uuid not null references products(id) on delete cascade,
  relation    relation_type not null default 'alternative',
  sort_order  int not null default 0,
  primary key (product_id, related_id),
  check (product_id <> related_id)
);

-- ---------------------------------------------------------------------------
-- Editorial
-- ---------------------------------------------------------------------------

create table authors (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              citext not null unique,
  role              text,
  bio               text,
  avatar_media_id   uuid references media(id) on delete set null,
  linkedin_url      text,
  created_at        timestamptz not null default now()
);

create table blog_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        citext not null unique,
  description text,
  sort_order  int not null default 0
);

create table blog_posts (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  slug             citext not null unique,
  excerpt          text,
  body             text not null,
  cover_media_id   uuid references media(id) on delete set null,
  cover_alt        text,
  author_id        uuid references authors(id) on delete set null,
  category_id      uuid references blog_categories(id) on delete set null,
  is_technical     boolean not null default false,  -- routes to /resources/technical
  status           content_status not null default 'draft',
  published_at     timestamptz,
  -- [{question, answer}] -> on-page FAQ + FAQPage JSON-LD. Null means no FAQ schema.
  faq_items        jsonb,
  meta_title          text,
  meta_description    text,
  og_title            text,
  og_description      text,
  og_image_media_id   uuid references media(id) on delete set null,
  canonical_override  text,
  noindex             boolean not null default false,
  keywords            text[],
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint faq_items_is_array
    check (faq_items is null or jsonb_typeof(faq_items) = 'array')
);

create table blog_post_products (
  post_id     uuid not null references blog_posts(id) on delete cascade,
  product_id  uuid not null references products(id) on delete cascade,
  primary key (post_id, product_id)
);

create table faqs (
  id          uuid primary key default gen_random_uuid(),
  question    text not null,
  answer      text not null,
  scope       faq_scope not null default 'global',
  scope_id    uuid,     -- product / category / industry id, per scope
  sort_order  int not null default 0,
  status      content_status not null default 'draft',
  check (scope = 'global' or scope_id is not null)
);

create table downloads (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  slug          citext not null unique,
  description   text,
  media_id      uuid not null references media(id) on delete restrict,
  kind          download_kind not null default 'other',
  requires_lead boolean not null default false,
  sort_order    int not null default 0,
  status        content_status not null default 'draft'
);

-- Seeded EMPTY. Nothing renders on /quality until real certificates are supplied.
create table certifications (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  issuing_body       text not null,
  certificate_number text,
  scope_note         text,
  valid_from         date,
  valid_until        date,
  media_id           uuid references media(id) on delete set null,
  sort_order         int not null default 0,
  status             content_status not null default 'draft'
);

-- Seeded EMPTY. consent_reference is required: no testimonial without recorded permission.
create table testimonials (
  id                uuid primary key default gen_random_uuid(),
  quote             text not null,
  author_name       text not null,
  author_title      text,
  company           text,
  industry_id       uuid references industries(id) on delete set null,
  consent_reference text not null,
  sort_order        int not null default 0,
  status            content_status not null default 'draft'
);

-- ---------------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------------

create table inquiries (
  id                   uuid primary key default gen_random_uuid(),
  kind                 inquiry_kind not null default 'quote',
  full_name            text not null,
  company              text,
  email                citext not null,
  phone                text not null,
  country              text,
  product_id           uuid references products(id) on delete set null,
  product_name_text    text,   -- kept so the lead survives the product being deleted
  quantity             text,
  specification        text,
  application_text     text,
  message              text,
  attachment_media_id  uuid references media(id) on delete set null,
  -- Attribution captured server-side; never trusted from the client
  source_path   text,
  referrer      text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  utm_term      text,
  utm_content   text,
  user_agent    text,
  visitor_id    text,
  status          inquiry_status not null default 'new',
  internal_notes  text,
  created_at      timestamptz not null default now()
);

-- Outbox: a CRM outage must never lose a lead
create table crm_lead_sync (
  id              uuid primary key default gen_random_uuid(),
  external_id     text not null unique,
  source          text not null,
  source_id       uuid,
  payload         jsonb not null,
  status          text not null default 'pending',
  attempts        int not null default 0,
  last_error      text,
  crm_record_id   text,
  next_attempt_at timestamptz not null default now(),
  delivered_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table visitor_logs (
  id           bigserial primary key,
  visitor_id   text,
  path         text,
  referrer     text,
  user_agent   text,
  geo_location text,
  created_at   timestamptz not null default now()
);

create table call_clicks (
  id           bigserial primary key,
  visitor_id   text,
  phone_number text not null,
  source       text,
  last_page    text,
  user_agent   text,
  referrer     text,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site configuration
-- ---------------------------------------------------------------------------

create table site_settings (
  id                 boolean primary key default true,
  company_name       text not null,
  address_line       text not null,
  city               text not null,
  state              text,
  postal_code        text,
  country            text not null default 'India',
  phone_primary      text,
  phone_secondary    text,
  email_primary      citext,
  whatsapp_number    text,
  gst_number         text,
  cin_number         text,
  iec_code           text,
  social_links       jsonb not null default '{}'::jsonb,
  default_og_image_id uuid references media(id) on delete set null,
  updated_at         timestamptz not null default now(),
  constraint site_settings_singleton check (id)
);

create table navigation (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references navigation(id) on delete cascade,
  label       text not null,
  href        text not null,
  sort_order  int not null default 0,
  is_visible  boolean not null default true
);

-- This is what preserves the legacy .html rankings. Read at build time into next.config.ts.
create table redirects (
  id          uuid primary key default gen_random_uuid(),
  from_path   text not null unique,
  to_path     text,
  status_code int not null default 301,
  is_active   boolean not null default true,
  note        text,
  created_at  timestamptz not null default now(),
  check (status_code in (301, 302, 308, 410)),
  check (status_code = 410 or to_path is not null)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index products_category_idx      on products (category_id);
create index products_status_idx        on products (status) where status = 'published';
create index products_featured_idx      on products (is_featured) where is_featured;
create index products_astm_gin          on products using gin (astm_standards);
create index product_categories_parent  on product_categories (parent_id);
create index product_forms_product      on product_forms (product_id);
create index product_specs_product      on product_specifications (product_id);
create index product_images_product     on product_images (product_id);
create index product_industries_ind     on product_industries (industry_id);
create index product_applications_app   on product_applications (application_id);
create index blog_posts_published       on blog_posts (status, published_at desc);
create index blog_post_products_product on blog_post_products (product_id);
create index faqs_scope_idx             on faqs (scope, scope_id);
create index inquiries_created_idx      on inquiries (created_at desc);
create index inquiries_status_idx       on inquiries (status);
create index crm_sync_pending_idx       on crm_lead_sync (status, next_attempt_at);
create index redirects_from_idx         on redirects (from_path) where is_active;
create index visitor_logs_created_idx   on visitor_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'product_categories', 'products', 'industries', 'applications',
    'blog_posts', 'crm_lead_sync', 'site_settings'
  ]
  loop
    execute format(
      'create trigger %I_set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t, t
    );
  end loop;
end;
$$;


-- ============ 0002_rls_policies.sql ============

-- Row Level Security.
--
-- Two rules govern everything below:
--   1. anon may READ published content and nothing else. It has no INSERT, UPDATE or
--      DELETE grant on any table. Every write path in the app is a Server Action using
--      the service role, which bypasses RLS deliberately and validates with Zod first.
--   2. Admin access is a row in admin_users keyed to auth.users, not a JWT claim the
--      client could influence.

-- ---------------------------------------------------------------------------
-- Admin identity
-- ---------------------------------------------------------------------------

create table admin_users (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      citext not null,
  full_name  text,
  created_at timestamptz not null default now()
);

alter table admin_users enable row level security;

create or replace function is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

create policy "admins read admin_users"
  on admin_users for select to authenticated
  using (is_admin());

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere. No table is left open.
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'media', 'product_categories', 'products', 'product_forms',
    'product_specifications', 'product_images', 'industries', 'applications',
    'product_industries', 'product_applications', 'industry_applications',
    'product_related', 'authors', 'blog_categories', 'blog_posts',
    'blog_post_products', 'faqs', 'downloads', 'certifications', 'testimonials',
    'inquiries', 'crm_lead_sync', 'visitor_logs', 'call_clicks',
    'site_settings', 'navigation', 'redirects'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Public read: content gated on status = 'published'
-- ---------------------------------------------------------------------------

create policy "public reads published categories"
  on product_categories for select to anon, authenticated
  using (status = 'published');

create policy "public reads published products"
  on products for select to anon, authenticated
  using (status = 'published');

create policy "public reads published industries"
  on industries for select to anon, authenticated
  using (status = 'published');

create policy "public reads published applications"
  on applications for select to anon, authenticated
  using (status = 'published');

create policy "public reads published posts"
  on blog_posts for select to anon, authenticated
  using (status = 'published' and published_at is not null and published_at <= now());

create policy "public reads published faqs"
  on faqs for select to anon, authenticated
  using (status = 'published');

create policy "public reads published downloads"
  on downloads for select to anon, authenticated
  using (status = 'published');

create policy "public reads published certifications"
  on certifications for select to anon, authenticated
  using (status = 'published');

create policy "public reads published testimonials"
  on testimonials for select to anon, authenticated
  using (status = 'published');

-- Child rows inherit their parent's visibility rather than being open outright.

create policy "public reads forms of published products"
  on product_forms for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = product_id and p.status = 'published'
  ));

create policy "public reads specs of published products"
  on product_specifications for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = product_id and p.status = 'published'
  ));

create policy "public reads images of published products"
  on product_images for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = product_id and p.status = 'published'
  ));

create policy "public reads product_industries"
  on product_industries for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = product_id and p.status = 'published'
  ));

create policy "public reads product_applications"
  on product_applications for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = product_id and p.status = 'published'
  ));

create policy "public reads industry_applications"
  on industry_applications for select to anon, authenticated using (true);

create policy "public reads product_related"
  on product_related for select to anon, authenticated
  using (exists (
    select 1 from products p where p.id = related_id and p.status = 'published'
  ));

create policy "public reads blog_post_products"
  on blog_post_products for select to anon, authenticated
  using (exists (
    select 1 from blog_posts b where b.id = post_id and b.status = 'published'
  ));

-- Reference data, safe to read in full
create policy "public reads media"        on media        for select to anon, authenticated using (true);
create policy "public reads authors"      on authors      for select to anon, authenticated using (true);
create policy "public reads blog_cats"    on blog_categories for select to anon, authenticated using (true);
create policy "public reads settings"     on site_settings for select to anon, authenticated using (true);
create policy "public reads navigation"   on navigation   for select to anon, authenticated using (is_visible);
create policy "public reads redirects"    on redirects    for select to anon, authenticated using (is_active);

-- ---------------------------------------------------------------------------
-- Leads and analytics: NO public policy at all.
--
-- inquiries, crm_lead_sync, visitor_logs and call_clicks deliberately have no
-- anon policy. RLS is on and nothing matches, so anon cannot read or write them.
-- Writes go through Server Actions with the service role. This is why a scraped
-- anon key cannot harvest the company's sales leads.
-- ---------------------------------------------------------------------------

create policy "admins read inquiries"      on inquiries    for select to authenticated using (is_admin());
create policy "admins update inquiries"    on inquiries    for update to authenticated using (is_admin()) with check (is_admin());
create policy "admins read crm_sync"       on crm_lead_sync for select to authenticated using (is_admin());
create policy "admins read visitor_logs"   on visitor_logs for select to authenticated using (is_admin());
create policy "admins read call_clicks"    on call_clicks  for select to authenticated using (is_admin());

-- ---------------------------------------------------------------------------
-- Admin write access across content tables
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'media', 'product_categories', 'products', 'product_forms',
    'product_specifications', 'product_images', 'industries', 'applications',
    'product_industries', 'product_applications', 'industry_applications',
    'product_related', 'authors', 'blog_categories', 'blog_posts',
    'blog_post_products', 'faqs', 'downloads', 'certifications', 'testimonials',
    'site_settings', 'navigation', 'redirects'
  ]
  loop
    execute format(
      'create policy "admins manage %1$s" on public.%1$I
         for all to authenticated
         using (public.is_admin()) with check (public.is_admin())', t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Revoke anon write grants explicitly. Belt and braces alongside RLS.
-- ---------------------------------------------------------------------------

revoke insert, update, delete on all tables in schema public from anon;

alter default privileges in schema public
  revoke insert, update, delete on tables from anon;


-- ============ 0003_seed_catalogue.sql ============

-- Seed data.
--
-- Everything here traces to BUSINESS_REQUIREMENTS.md §1 (the brochure and company
-- documents) or to published UNS/ASTM designations. Nothing is invented.
--
-- Products seed as PUBLISHED, but only carry what is verifiable: grade name, UNS
-- designation, category and trademark owner. That is genuine supply information and
-- not a thin page. What they deliberately do NOT carry is per-grade forms, sizes,
-- MOQ, lead time or chemistry — none of that is verified yet, so the columns stay
-- null and the UI omits those sections rather than inventing them.
--
-- This mirrors src/lib/data/catalogue.ts, which is the build-time fallback used
-- before the database is provisioned. Keep the two in step until the fallback is
-- retired.

-- ---------------------------------------------------------------------------
-- Site settings
-- ---------------------------------------------------------------------------

insert into site_settings (
  id, company_name, address_line, city, state, postal_code, country,
  phone_primary, phone_secondary, email_primary,
  whatsapp_number, gst_number, cin_number, iec_code, social_links
) values (
  true,
  'Ramani Steel House',
  '65/73, C.P. Tank Road',
  'Mumbai', 'Maharashtra', '400004', 'India',
  '+912222421388', '+912266362224', 'info@ramanisteel.com',
  null,   -- [CONTENT REQUIRED] WhatsApp business number
  '27AAAFR8488B1Z1',  -- verified against the Form GST REG-06 certificate
  null,   -- [CONTENT REQUIRED] CIN (partnership firm may not have one)
  '0393066606',  -- DGFT Importer-Exporter Code certificate, issued 1993
  '{}'::jsonb  -- [CONTENT REQUIRED] social profiles for Organization sameAs
);

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------

insert into product_categories (name, slug, summary, sort_order, status) values
  ('Pure Nickel', 'pure-nickel',
   'Commercially pure nickel in grades 200, 201, N6 and 270, held in Mumbai stock for chemical, chlor-alkali, electrical and battery applications.', 10, 'published'),
  ('Nickel Alloys & Super Alloys', 'nickel-alloys',
   'Nickel-based alloys and super alloys for high-temperature and corrosive service, covering the Inconel, Incoloy, Monel, Hastelloy and Nimonic families.', 20, 'published'),
  ('Titanium & Titanium Alloys', 'titanium',
   'Commercially pure titanium and titanium alloys from Grade 1 through Grade 23, for aerospace, chemical processing and medical applications.', 30, 'published'),
  ('Stainless Steel', 'stainless-steel',
   'Austenitic stainless steel in the 300 series, including the low-carbon, high-carbon and stabilised grades used across process and construction industries.', 40, 'published'),
  ('Duplex & Super Duplex', 'duplex-super-duplex',
   'Duplex and super duplex stainless steel for chloride-bearing and high-strength service, together with the precipitation-hardening grades.', 50, 'published'),
  ('6Mo Stainless Steel', '6mo-stainless',
   'Super-austenitic 6-molybdenum stainless steel for seawater, desalination and high-chloride duty where 316L is not sufficient.', 60, 'published'),
  ('Special Stainless Steel', 'special-stainless',
   'Heat-resistant and specialised corrosion-resistant stainless grades for furnace, kiln and aggressive chemical environments.', 70, 'published'),
  ('Busbars & Nickel Strip', 'busbars',
   'Nickel strip punched to your cell layout, plus copper, aluminium, nickel-plated and clad busbars for lithium-ion packs in EV, solar and energy storage.', 80, 'published'),
  ('Metal Powder for AM', 'metal-powder',
   'Gas-atomised, spherical metal powder for additive manufacturing — nine alloys across iron, nickel, titanium, cobalt and aluminium, stocked in five particle size cuts.', 90, 'published');

-- Sub-categories under Nickel Alloys
insert into product_categories (parent_id, name, slug, summary, sort_order, status)
select id, v.name, v.slug, v.summary, v.sort_order, 'published'
from product_categories, (values
  ('Inconel',   'inconel',   'Nickel-chromium alloys for high-temperature strength and oxidation resistance.', 10),
  ('Incoloy',   'incoloy',   'Nickel-iron-chromium alloys for high-temperature and sour-service environments.', 20),
  ('Monel',     'monel',     'Nickel-copper alloys for seawater, brine and reducing-acid service.', 30),
  ('Hastelloy', 'hastelloy', 'Nickel-molybdenum and nickel-chromium-molybdenum alloys for the most aggressive reducing and mixed acids.', 40),
  ('Nimonic',   'nimonic',   'Nickel-chromium creep-resistant alloys for load-bearing service at temperature.', 50)
) as v(name, slug, summary, sort_order)
where product_categories.slug = 'nickel-alloys';

-- ---------------------------------------------------------------------------
-- Industries (the eight named on the brochure)
-- ---------------------------------------------------------------------------

insert into industries (name, slug, summary, sort_order, status) values
  ('Aerospace', 'aerospace',
   'Titanium, nickel super alloys and precipitation-hardening stainless for airframe, engine and fastener applications.', 10, 'published'),
  ('Oil & Gas', 'oil-and-gas',
   'Duplex, super duplex, 6Mo and nickel alloys for downhole, offshore and sour-service conditions.', 20, 'published'),
  ('Chemical', 'chemical',
   'Corrosion-resistant alloys for reactors, heat exchangers and piping in acid and chloride service.', 30, 'published'),
  ('Pharmaceutical', 'pharmaceutical',
   'Hygienic-grade stainless steel and nickel alloys for process vessels, piping and clean-in-place systems.', 40, 'published'),
  ('Automobile', 'automobile',
   'Stainless steel, nickel strip and precision components for vehicle systems and battery assemblies.', 50, 'published'),
  ('EV Battery', 'ev-battery',
   'Nickel strip, busbars and clad conductors for lithium-ion cell interconnection in EV, solar and energy storage packs.', 60, 'published'),
  ('Construction', 'construction',
   'Structural and architectural stainless steel for building, infrastructure and cladding applications.', 70, 'published'),
  ('Electrical', 'electrical',
   'Pure nickel, copper and plated conductors for electrical connection, contact and current-carrying components.', 80, 'published');

-- ---------------------------------------------------------------------------
-- Products
--
-- Grade names are exactly as printed in the brochure. UNS numbers are filled only
-- where independently verifiable; left null otherwise rather than guessed.
-- All seed as draft: see the header note.
-- ---------------------------------------------------------------------------

insert into products (category_id, name, slug, grade_designation, uns_number, trademark_owner, sort_order, status)
select c.id, v.name, v.slug, v.grade, v.uns, v.tm, v.sort_order, 'published'
from (values
  -- Pure Nickel
  ('pure-nickel', 'Nickel 200',  'nickel-200',  '200',  'N02200', null, 10),
  ('pure-nickel', 'Nickel 201',  'nickel-201',  '201',  'N02201', null, 20),
  ('pure-nickel', 'Nickel N6',   'nickel-n6',   'N6',   null,     null, 30),
  ('pure-nickel', 'Nickel 270',  'nickel-270',  '270',  'N02270', null, 40),

  -- Inconel (registered trademark of Special Metals Corporation)
  ('inconel', 'Inconel 600',   'inconel-600',   '600',   'N06600', 'Special Metals Corporation', 10),
  ('inconel', 'Inconel 601',   'inconel-601',   '601',   'N06601', 'Special Metals Corporation', 20),
  ('inconel', 'Inconel 602CA', 'inconel-602ca', '602CA', 'N06025', 'Special Metals Corporation', 30),
  ('inconel', 'Inconel 617',   'inconel-617',   '617',   'N06617', 'Special Metals Corporation', 40),
  ('inconel', 'Inconel 625',   'inconel-625',   '625',   'N06625', 'Special Metals Corporation', 50),
  ('inconel', 'Inconel 626',   'inconel-626',   '626',   null,     'Special Metals Corporation', 60),
  ('inconel', 'Inconel 718',   'inconel-718',   '718',   'N07718', 'Special Metals Corporation', 70),
  ('inconel', 'Inconel 725',   'inconel-725',   '725',   'N07725', 'Special Metals Corporation', 80),
  ('inconel', 'Inconel X-750', 'inconel-x750',  'X-750', 'N07750', 'Special Metals Corporation', 90),
  ('inconel', 'Inconel 751',   'inconel-751',   '751',   'N07751', 'Special Metals Corporation', 100),

  -- Incoloy (registered trademark of Special Metals Corporation)
  ('incoloy', 'Incoloy 330',   'incoloy-330',   '330',   'N08330', 'Special Metals Corporation', 10),
  ('incoloy', 'Incoloy 800',   'incoloy-800',   '800',   'N08800', 'Special Metals Corporation', 20),
  ('incoloy', 'Incoloy 800H',  'incoloy-800h',  '800H',  'N08810', 'Special Metals Corporation', 30),
  ('incoloy', 'Incoloy 800HT', 'incoloy-800ht', '800HT', 'N08811', 'Special Metals Corporation', 40),
  ('incoloy', 'Incoloy 825',   'incoloy-825',   '825',   'N08825', 'Special Metals Corporation', 50),
  ('incoloy', 'Incoloy 909',   'incoloy-909',   '909',   'N19909', 'Special Metals Corporation', 60),
  ('incoloy', 'Incoloy 925',   'incoloy-925',   '925',   'N09925', 'Special Metals Corporation', 70),

  -- Monel (registered trademark of Special Metals Corporation)
  ('monel', 'Monel K-400', 'monel-k400', 'K-400', null,     'Special Metals Corporation', 10),
  ('monel', 'Monel K-405', 'monel-k405', 'K-405', 'N04405', 'Special Metals Corporation', 20),
  ('monel', 'Monel K-500', 'monel-k500', 'K-500', 'N05500', 'Special Metals Corporation', 30),

  -- Hastelloy (registered trademark of Haynes International)
  ('hastelloy', 'Hastelloy C276',  'hastelloy-c276',  'C276',  'N10276', 'Haynes International, Inc.', 10),
  ('hastelloy', 'Hastelloy C22',   'hastelloy-c22',   'C22',   'N06022', 'Haynes International, Inc.', 20),
  ('hastelloy', 'Hastelloy C4',    'hastelloy-c4',    'C4',    'N06455', 'Haynes International, Inc.', 30),
  ('hastelloy', 'Hastelloy C2000', 'hastelloy-c2000', 'C2000', 'N06200', 'Haynes International, Inc.', 40),
  ('hastelloy', 'Hastelloy X',     'hastelloy-x',     'X',     'N06002', 'Haynes International, Inc.', 50),
  ('hastelloy', 'Hastelloy B3',    'hastelloy-b3',    'B3',    'N10675', 'Haynes International, Inc.', 60),
  ('hastelloy', 'Hastelloy G',     'hastelloy-g',     'G',     null,     'Haynes International, Inc.', 70),

  -- Nimonic (registered trademark of Special Metals Corporation)
  ('nimonic', 'Nimonic 75',  'nimonic-75',  '75',  'N06075', 'Special Metals Corporation', 10),
  ('nimonic', 'Nimonic 80A', 'nimonic-80a', '80A', 'N07080', 'Special Metals Corporation', 20),
  ('nimonic', 'Nimonic 90',  'nimonic-90',  '90',  'N07090', 'Special Metals Corporation', 30),

  -- Titanium
  ('titanium', 'Titanium Grade 1',  'titanium-grade-1',  'Grade 1',  'R50250', null, 10),
  ('titanium', 'Titanium Grade 2',  'titanium-grade-2',  'Grade 2',  'R50400', null, 20),
  ('titanium', 'Titanium Grade 3',  'titanium-grade-3',  'Grade 3',  'R50550', null, 30),
  ('titanium', 'Titanium Grade 4',  'titanium-grade-4',  'Grade 4',  'R50700', null, 40),
  ('titanium', 'Titanium Grade 5 (Ti-6Al-4V)', 'titanium-grade-5', 'Grade 5', 'R56400', null, 50),
  ('titanium', 'Titanium Grade 6',  'titanium-grade-6',  'Grade 6',  'R54520', null, 60),
  ('titanium', 'Titanium Grade 7',  'titanium-grade-7',  'Grade 7',  'R52400', null, 70),
  ('titanium', 'Titanium Grade 9',  'titanium-grade-9',  'Grade 9',  'R56320', null, 80),
  ('titanium', 'Titanium Grade 12', 'titanium-grade-12', 'Grade 12', 'R53400', null, 90),
  ('titanium', 'Titanium Grade 23 (Ti-6Al-4V ELI)', 'titanium-grade-23', 'Grade 23', 'R56407', null, 100),

  -- Stainless Steel
  ('stainless-steel', 'Stainless Steel 303',  'stainless-steel-303',  '303',  'S30300', null, 10),
  ('stainless-steel', 'Stainless Steel 304',  'stainless-steel-304',  '304',  'S30400', null, 20),
  ('stainless-steel', 'Stainless Steel 304H', 'stainless-steel-304h', '304H', 'S30409', null, 30),
  ('stainless-steel', 'Stainless Steel 304L', 'stainless-steel-304l', '304L', 'S30403', null, 40),
  ('stainless-steel', 'Stainless Steel 309S', 'stainless-steel-309s', '309S', 'S30908', null, 50),
  ('stainless-steel', 'Stainless Steel 310',  'stainless-steel-310',  '310',  'S31000', null, 60),
  ('stainless-steel', 'Stainless Steel 310S', 'stainless-steel-310s', '310S', 'S31008', null, 70),
  ('stainless-steel', 'Stainless Steel 316',  'stainless-steel-316',  '316',  'S31600', null, 80),
  ('stainless-steel', 'Stainless Steel 316L', 'stainless-steel-316l', '316L', 'S31603', null, 90),
  ('stainless-steel', 'Stainless Steel 317L', 'stainless-steel-317l', '317L', 'S31703', null, 100),
  ('stainless-steel', 'Stainless Steel 321H', 'stainless-steel-321h', '321H', 'S32109', null, 110),
  ('stainless-steel', 'Stainless Steel 347H', 'stainless-steel-347h', '347H', 'S34709', null, 120),

  -- Duplex / Super Duplex / PH
  ('duplex-super-duplex', 'Duplex 2205 (S31803)',      'duplex-2205',       '2205',  'S31803', null, 10),
  ('duplex-super-duplex', 'Super Duplex 2507 (S32750)','super-duplex-32750','32750', 'S32750', null, 20),
  ('duplex-super-duplex', 'Super Duplex S32760',       'super-duplex-32760','32760', 'S32760', null, 30),
  ('duplex-super-duplex', '17-4PH (SUS 630)',          '17-4ph',            '17-4PH','S17400', null, 40),
  ('duplex-super-duplex', '15-5PH',                    '15-5ph',            '15-5PH','S15500', null, 50),
  ('duplex-super-duplex', 'XM-19 (Nitronic 50)',       'xm-19',             'XM-19', 'S20910', null, 60),

  -- 6Mo super-austenitic
  ('6mo-stainless', '904L',      '904l',      '904L',    'N08904', null, 10),
  ('6mo-stainless', '254 SMO',   '254-smo',   '254 SMO', 'S31254', 'Outokumpu', 20),
  ('6mo-stainless', 'SMO 654',   'smo-654',   'SMO 654', 'S32654', 'Outokumpu', 30),
  ('6mo-stainless', 'AL-6XN',    'al-6xn',    'AL-6XN',  'N08367', 'ATI Properties, Inc.', 40),
  ('6mo-stainless', 'Alloy 926', 'alloy-926', '926',     'N08926', null, 50),

  -- Special stainless
  ('special-stainless', 'Alloy 330',   'alloy-330',   '330',   'N08330', null, 10),
  ('special-stainless', 'Alloy 20',    'alloy-20',    '20',    'N08020', null, 20),
  ('special-stainless', 'Alloy 28',    'alloy-28',    '28',    'N08028', null, 30),
  ('special-stainless', 'Alloy 31',    'alloy-31',    '31',    'N08031', null, 40),
  ('special-stainless', 'Alloy 59',    'alloy-59',    '59',    'N06059', null, 50),
  ('special-stainless', 'Alloy 253MA', 'alloy-253ma', '253MA', 'S30815', 'Outokumpu', 60),

  -- Nickel strip, indexed by CELL FORMAT rather than material type. The sister
  -- site nickelbusbar.com lists the same physical products as pure/plated/custom;
  -- splitting them by the cell they fit produces pages answering a different
  -- question instead of near-duplicates competing with that site.
  ('busbars', 'Nickel Strip for 18650 Cells', 'nickel-strip-18650',           null, 'N02200', null, 10),
  ('busbars', 'Nickel Strip for 21700 Cells', 'nickel-strip-21700',           null, 'N02200', null, 20),
  ('busbars', 'Nickel Strip for 26650 Cells', 'nickel-strip-26650',           null, 'N02200', null, 30),
  ('busbars', 'Nickel Strip for 32650 Cells', 'nickel-strip-32650',           null, 'N02200', null, 40),
  ('busbars', 'Nickel Strip for 32700 Cells', 'nickel-strip-32700',           null, 'N02200', null, 50),
  ('busbars', 'Plain Nickel Strip',           'plain-nickel-strip',           null, 'N02200', null, 60),

  -- Busbars
  ('busbars', 'Nickel Busbar',                'nickel-busbar',                null, null, null, 70),
  ('busbars', 'Copper Busbar',                'copper-busbar',                null, null, null, 80),
  ('busbars', 'Aluminium Busbar',             'aluminium-busbar',             null, null, null, 90),
  ('busbars', 'Nickel Plated Copper Busbar',  'nickel-plated-copper-busbar',  null, null, null, 100),
  ('busbars', 'Nickel Plated Steel Busbar',   'nickel-plated-steel-busbar',   null, null, null, 110),
  ('busbars', 'Nickel-Copper Sandwich Busbar','nickel-copper-sandwich-busbar',null, null, null, 120),

  -- Metal powder for additive manufacturing.
  -- A RECENT line: do not attach the "52 years" heritage claim or the Nippon
  -- Steel partnership to it. UNS numbers are the wrought equivalents; powder is
  -- specified by its own ASTM F-series standard, held in src/lib/specs.ts.
  ('metal-powder', 'SS 316L Metal Powder',       'powder-ss316l',      '316L',         'S31603', null, 10),
  ('metal-powder', 'H13 Tool Steel Powder',      'powder-h13',         'H13',          'T20813', null, 20),
  ('metal-powder', 'MS1 Maraging Steel Powder',  'powder-ms1',         'MS1',          null,     null, 30),
  ('metal-powder', 'Inconel 718 Metal Powder',   'powder-inconel-718', '718',          'N07718', 'Special Metals Corporation', 40),
  ('metal-powder', 'Inconel 625 Metal Powder',   'powder-inconel-625', '625',          'N06625', 'Special Metals Corporation', 50),
  ('metal-powder', 'Ti-6Al-4V Metal Powder',     'powder-ti64',        'Grade 5 / 23', 'R56400', null, 60),
  ('metal-powder', 'CP Titanium Grade 2 Powder', 'powder-cpti-gr2',    'Grade 2',      'R50400', null, 70),
  ('metal-powder', 'CoCrMo Metal Powder',        'powder-cocrmo',      'CoCrMo',       'R31538', null, 80),
  ('metal-powder', 'AlSi10Mg Metal Powder',      'powder-alsi10mg',    'AlSi10Mg',     null,     null, 90)
) as v(cat_slug, name, slug, grade, uns, tm, sort_order)
join product_categories c on c.slug = v.cat_slug;

-- ---------------------------------------------------------------------------
-- Navigation
-- ---------------------------------------------------------------------------

insert into navigation (label, href, sort_order) values
  ('Products',    '/products',       10),
  ('Industries',  '/industries',     20),
  ('About',       '/about',          30),
  ('Quality',     '/quality',        40),
  ('Capability',  '/infrastructure', 50),
  ('Resources',   '/resources',      60),
  ('Contact',     '/contact',        70);

-- ---------------------------------------------------------------------------
-- Legacy URL redirects
--
-- The current ramanisteel.com is static HTML. These URLs carry whatever authority
-- the domain has and must not 404 after cutover. See SEO_STRATEGY.md §4.
--
-- INCOMPLETE BY DESIGN: this covers only what the live navigation exposes. Crawl the
-- full live site before launch and add every remaining URL.
-- ---------------------------------------------------------------------------

insert into redirects (from_path, to_path, status_code, note) values
  ('/stainless.html',       '/products/stainless-steel',      301, 'legacy nav'),
  ('/duplex.html',          '/products/duplex-super-duplex',  301, 'legacy nav'),
  ('/Nickel_Alloys.html',   '/products/nickel-alloys',        301, 'legacy nav'),
  ('/titanium.html',        '/products/titanium',             301, 'legacy nav'),
  ('/strips-busbars.html',  '/products/busbars',              301, 'legacy nav'),
  ('/coil.html',            '/products',                      301, 'form landing page pending'),
  ('/sheets-plates.html',   '/products',                      301, 'form landing page pending'),
  ('/round-bars.html',      '/products',                      301, 'form landing page pending'),
  ('/pipes-tubes.html',     '/products',                      301, 'form landing page pending'),
  ('/quality.html',         '/quality',                       301, 'legacy nav'),
  ('/certificates.html',    '/quality',                       301, 'legacy page now 404s upstream'),
  ('/enquiry.html',         '/request-quote',                 301, 'legacy nav'),
  ('/contact.html',         '/contact',                       301, 'legacy nav'),
  ('/about.html',           '/about',                         301, 'legacy nav'),
  ('/index.html',           '/',                              301, 'legacy nav');
  -- '/scrap.html' deliberately omitted: pending a decision on whether scrap is still a line.


commit;
