-- =====================================================================
-- 0010: email every new enquiry
--
-- After an enquiry is saved, the database calls the Google Apps Script in
-- scripts/enquiry-mail/Code.gs, which sends the email. The call is queued by
-- pg_net, so the visitor's form is not slowed, and any failure here is swallowed:
-- an enquiry is always saved even if the email cannot be sent.
--
-- BEFORE RUNNING, in the Supabase SQL editor (project wvtyxctgogdluknzawwm):
-- replace the two PASTE values below. Never save the real values back into this
-- repository.
--
-- Safe to run more than once. To switch the emails off:
--   drop trigger if exists inquiries_email on public.inquiries;
-- =====================================================================

begin;

create extension if not exists pg_net;

-- A schema the website's API does not expose, so nobody can read the key.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.email_enquiry()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url    constant text := 'PASTE-YOUR-WEB-APP-URL-HERE';
  v_secret constant text := 'PASTE-YOUR-SECRET-KEY-HERE';
  v_slug   text;
  v_name   text;
  v_powder boolean;
begin
  select p.slug, p.name into v_slug, v_name
    from public.products p
   where p.id = new.product_id;

  v_name := coalesce(nullif(new.product_name_text, ''), v_name);

  -- A powder enquiry: about a powder product, sent from a powder page, or
  -- mentioning powder.
  v_powder := coalesce(v_slug, '') like 'powder-%'
           or coalesce(new.source_path, '') like '%/products/metal-powder%'
           or coalesce(v_name, '') ilike '%powder%'
           or coalesce(new.message, '') ilike '%powder%';

  perform net.http_post(
    url := v_url,
    body := jsonb_build_object(
      'secret', v_secret,
      'powder', v_powder,
      'enquiry', jsonb_build_object(
        'full_name', new.full_name,
        'company', new.company,
        'phone', new.phone,
        'email', new.email::text,
        'country', new.country,
        'product_name', v_name,
        'quantity', new.quantity,
        'specification', new.specification,
        'application', new.application_text,
        'message', new.message,
        'source_path', new.source_path,
        'created_at', new.created_at
      )
    ),
    headers := jsonb_build_object('Content-Type', 'application/json'),
    timeout_milliseconds := 15000
  );

  return new;
exception when others then
  raise warning 'email_enquiry failed: %', sqlerrm;
  return new;
end;
$$;

revoke all on function private.email_enquiry() from public, anon, authenticated;

drop trigger if exists inquiries_email on public.inquiries;
create trigger inquiries_email
  after insert on public.inquiries
  for each row execute function private.email_enquiry();

commit;
