-- =====================================================================
-- 0007 — Industries: add Medical & Implants, name the battery industry
--        for lithium-ion battery manufacturers
--
-- The brochure lists eight industries (Aerospace, Oil & Gas, Pharmaceutical,
-- Automobile, Construction, EV Battery, Electrical, Chemical). All eight already
-- exist. This adds Medical & Implants, and renames "EV Battery" to
-- "Lithium-Ion & EV Battery" because the brochure's own wording is "Lithium-Ion
-- Battery Manufacturers for EV, Solar and Energy Storage". The slug stays
-- ev-battery, so no URL changes.
--
-- Safe to run more than once. Run in the Supabase SQL editor for project
-- xjxrxzzgdsvzvikzdjov ONLY.
-- =====================================================================

begin;

insert into industries (name, slug, summary, sort_order, status)
values (
  'Medical & Implants',
  'medical',
  'Ti-6Al-4V ELI, commercially pure titanium and cobalt-chrome for orthopaedic and dental implants, in bar, sheet and plate or as spherical powder for 3D printing.',
  45,
  'published'
)
on conflict (slug) do update
   set name = excluded.name, summary = excluded.summary, sort_order = excluded.sort_order;

update industries
   set name    = 'Lithium-Ion & EV Battery',
       summary = 'Nickel strip, busbars and clad conductors for lithium-ion battery manufacturers: cell interconnection in EV, solar and energy storage packs.'
 where slug = 'ev-battery';

commit;
