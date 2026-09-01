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
