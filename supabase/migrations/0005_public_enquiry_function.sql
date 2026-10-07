-- 0005 — Enquiries from a static site.
--
-- Two things, both found by testing the live database rather than reading the
-- migrations:
--
-- 1. The site's "Get price" button sends kind = 'quick_enquiry' with no email.
--    The live table rejects both: 'quick_enquiry' is not in the inquiry_kind enum
--    ("invalid input value for enum inquiry_kind") and email is NOT NULL. So that
--    button — the main call to action on every product page — fails today. The
--    application code was changed to match the buyer's needs (a name and a mobile
--    number, nothing else) but the schema never was.
--
-- 2. Hosting on GitHub Pages means there is no server to hold the service-role
--    key and write a lead. The browser has to submit the enquiry itself, with the
--    public (anon) key — which is safe only if the database is the thing that
--    decides what an anonymous caller may do. That is this function: the one
--    write path open to the public, validating and rate-limiting inside Postgres
--    where a caller cannot skip it. The anon role still has no table grants and
--    still cannot read a single enquiry back.
--
-- Apply in the Supabase SQL editor. Safe to re-run.

-- ---------------------------------------------------------------------------
-- 1. Align the table with what the site sends
-- ---------------------------------------------------------------------------

alter type public.inquiry_kind add value if not exists 'quick_enquiry';

-- A mobile number is the contact route for most Indian B2B buyers; making a
-- buyer invent an email address to get a price costs real enquiries.
alter table public.inquiries alter column email drop not null;

-- ---------------------------------------------------------------------------
-- 2. The public submit function
-- ---------------------------------------------------------------------------

create or replace function public.submit_enquiry(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind     text := coalesce(nullif(btrim(payload->>'kind'), ''), 'quote');
  v_name     text := btrim(coalesce(payload->>'full_name', ''));
  v_phone    text := btrim(coalesce(payload->>'phone', ''));
  v_email    text := nullif(lower(btrim(coalesce(payload->>'email', ''))), '');
  v_visitor  text := nullif(left(btrim(coalesce(payload->>'visitor_id', '')), 80), '');
  v_product  text := nullif(left(btrim(coalesce(payload->>'product_slug', '')), 160), '');
  v_product_id uuid;
  v_headers  jsonb;
  v_recent_same integer;
  v_recent_all  integer;
  v_id       uuid;
begin
  -- Honeypot. A real visitor never sees this field; anything in it is a bot.
  -- Answer as though it worked so the bot learns nothing.
  if coalesce(payload->>'website', '') <> '' then
    return jsonb_build_object('ok', true);
  end if;

  if v_kind not in ('quote', 'contact', 'download', 'product_enquiry', 'quick_enquiry') then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    return jsonb_build_object('ok', false, 'error', 'invalid', 'field', 'fullName');
  end if;

  -- Permissive on purpose: international buyers write numbers many ways.
  if v_phone !~ '^[+0-9][0-9 ()\-]{5,31}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid', 'field', 'phone');
  end if;

  if v_email is not null and (
       char_length(v_email) > 254
       or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     ) then
    return jsonb_build_object('ok', false, 'error', 'invalid', 'field', 'email');
  end if;

  -- Rate limiting, in the database so it cannot be bypassed from the browser.
  -- Per contact: the same phone, email or visitor sending repeatedly.
  select count(*) into v_recent_same
  from public.inquiries
  where created_at > now() - interval '10 minutes'
    and (
      phone = v_phone
      or (v_email is not null and email = v_email)
      or (v_visitor is not null and visitor_id = v_visitor)
    );
  if v_recent_same >= 3 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  -- Overall: a flood from many fake contacts. Far above any real day's traffic
  -- for this business, so it only ever trips on abuse.
  select count(*) into v_recent_all
  from public.inquiries
  where created_at > now() - interval '10 minutes';
  if v_recent_all >= 60 then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;

  if v_product is not null then
    select id into v_product_id from public.products where slug = v_product limit 1;
  end if;

  -- What the server can see for itself. Everything else about attribution is
  -- reported by the browser and is only as trustworthy as the browser.
  begin
    v_headers := current_setting('request.headers', true)::jsonb;
  exception when others then
    v_headers := null;
  end;

  insert into public.inquiries (
    kind, full_name, company, email, phone, country,
    product_id, product_name_text, quantity, specification, application_text,
    message, source_path, referrer,
    utm_source, utm_medium, utm_campaign, utm_term, utm_content,
    user_agent, visitor_id
  ) values (
    v_kind::public.inquiry_kind, v_name,
    nullif(left(btrim(coalesce(payload->>'company', '')), 160), ''),
    v_email, v_phone,
    nullif(left(btrim(coalesce(payload->>'country', '')), 80), ''),
    v_product_id,
    nullif(left(btrim(coalesce(payload->>'product_name', '')), 200), ''),
    nullif(left(btrim(coalesce(payload->>'quantity', '')), 120), ''),
    nullif(left(btrim(coalesce(payload->>'specification', '')), 400), ''),
    nullif(left(btrim(coalesce(payload->>'application', '')), 200), ''),
    nullif(left(btrim(coalesce(payload->>'message', '')), 4000), ''),
    nullif(left(btrim(coalesce(payload->>'source_path', '')), 300), ''),
    nullif(left(btrim(coalesce(payload->>'referrer', '')), 500), ''),
    nullif(left(btrim(coalesce(payload->>'utm_source', '')), 120), ''),
    nullif(left(btrim(coalesce(payload->>'utm_medium', '')), 120), ''),
    nullif(left(btrim(coalesce(payload->>'utm_campaign', '')), 120), ''),
    nullif(left(btrim(coalesce(payload->>'utm_term', '')), 120), ''),
    nullif(left(btrim(coalesce(payload->>'utm_content', '')), 120), ''),
    left(coalesce(v_headers->>'user-agent', ''), 400),
    v_visitor
  )
  returning id into v_id;

  -- The CRM outbox, as the server action used to do: if a downstream system is
  -- down, the lead is still queued rather than lost.
  insert into public.crm_lead_sync (external_id, source, source_id, payload)
  values (gen_random_uuid()::text, 'website_inquiry', v_id, payload - 'website');

  return jsonb_build_object('ok', true);
end;
$$;

-- Callable by the public — and nothing else changes for them: no table grants,
-- no read access to enquiries, no way to see what anyone else submitted.
revoke all on function public.submit_enquiry(jsonb) from public;
grant execute on function public.submit_enquiry(jsonb) to anon, authenticated;
