-- Why is a website enquiry not reaching the sheet? Read-only: changes nothing.
-- Paste into the Supabase SQL editor (project wvtyxctgogdluknzawwm) and run.
-- It shows no names, phone numbers or your secret key, so the result is safe to share.

select '1. Last enquiry saved' as checking,
       coalesce((select to_char(created_at at time zone 'Asia/Kolkata', 'DD Mon HH24:MI') || ' from ' || coalesce(source_path, '?')
                   from public.inquiries order by created_at desc limit 1), 'none saved') as result
union all
select '2. pg_net installed',
       case when exists (select 1 from pg_extension where extname = 'pg_net') then 'yes' else 'NO' end
union all
select '3. Trigger on enquiries',
       case when exists (select 1 from pg_trigger where tgname = 'inquiries_email' and not tgisinternal) then 'yes' else 'NO, the SQL file has not been run' end
union all
select '4. Web app address and key filled in',
       coalesce((select case
                   when position('PASTE-YOUR' in p.prosrc) > 0 then 'NO, a PASTE value is still there'
                   when p.prosrc !~ 'https://script\.google\.com/[^'']+/exec''' then 'NO, the address does not end in /exec'
                   else 'yes' end
                   from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'private' and p.proname = 'email_enquiry'), 'NO, function missing')
union all
select '5. Reply from Google',
       to_char(created at time zone 'Asia/Kolkata', 'DD Mon HH24:MI') || ' | status ' || coalesce(status_code::text, 'none')
       || ' | ' || left(regexp_replace(coalesce(error_msg, content, ''), '\s+', ' ', 'g'), 160)
  from (select * from net._http_response order by created desc limit 3) r;
