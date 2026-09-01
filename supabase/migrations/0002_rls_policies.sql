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
