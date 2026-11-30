-- =====================================================================
-- 0008 — Monel 400 and R-405, and the company email
--
-- "Monel K-400" is Monel 400 (UNS N04400), and the alloy sold as "K-405" is Monel
-- R-405 (UNS N04405), the free-machining grade. The slugs (monel-k400, monel-k405)
-- do not change, so no URL changes.
--
-- Also moves the company email on the settings row to mac@ramanisteel.com.
--
-- Safe to run more than once. Run for project wvtyxctgogdluknzawwm ONLY.
-- =====================================================================

begin;

update products
   set name = 'Monel 400', grade_designation = '400', uns_number = 'N04400'
 where slug = 'monel-k400';

update products
   set name = 'Monel R-405', grade_designation = 'R-405', uns_number = 'N04405'
 where slug = 'monel-k405';

update site_settings
   set email_primary = 'mac@ramanisteel.com'
 where email_primary = 'info@ramanisteel.com';

commit;
