-- =====================================================================
-- 0006 — Metal powder: datasheet grades and corrected UNS numbers
--
-- Source: the company's technical datasheets (RSH-DS-…, Rev 1) under
-- Powder Data / Data Sheet / RSH. Every UNS number below is the one printed
-- on the datasheet. Where a datasheet gives none, uns_number is NULL rather
-- than a near-match.
--
-- Corrections to rows seeded by 0004:
--   powder-cocrmo    R31538            -> R30075  (ASTM F75; R31538 is not the F75 alloy)
--   powder-ti64      "Grade 5 / 23"    -> "Grade 5"; Grade 23 ELI is its own product
--                                         with its own UNS (R56401, R56407)
--   powder-cpti-gr2  Grade 2, R50400   -> Grade 1 and 2, R50250 / R50400
--
-- New: 10 grades. Slugs are stable; existing URLs do not change.
--
-- Touches only metal-powder rows. Safe to run more than once.
-- Run in the Supabase SQL editor for project xjxrxzzgdsvzvikzdjov ONLY.
-- =====================================================================

begin;

update product_categories
   set summary = 'Gas-atomised, spherical metal powder for additive manufacturing: stainless and tool steel, nickel, titanium, cobalt, aluminium and tungsten grades, seventeen with technical datasheets, plus an alumina nanopowder for composites and coatings.'
 where slug = 'metal-powder';

-- New grades.
insert into products (category_id, name, slug, grade_designation, uns_number, trademark_owner, sort_order, status)
select c.id, v.name, v.slug, v.grade, v.uns, v.tm, v.sort_order, 'published'
from (values
  ('metal-powder', '17-4PH Stainless Steel Powder',       'powder-17-4ph',     '17-4PH',       'S17400',         null, 20),
  ('metal-powder', '15-5PH Stainless Steel Powder',       'powder-15-5ph',     '15-5PH',       'S15500',         null, 30),
  ('metal-powder', 'Inconel 939 Metal Powder',            'powder-inconel-939','939',          null,             'Special Metals Corporation', 80),
  ('metal-powder', 'Ti-6Al-4V Grade 23 ELI Metal Powder', 'powder-ti64-eli',   'Grade 23 ELI', 'R56401, R56407', null, 100),
  ('metal-powder', 'CoCrWMo Dental Alloy Powder',         'powder-cocrwmo',    'CoCrWMo',      null,             null, 130),
  ('metal-powder', 'CoCrW Dental Alloy Powder',           'powder-cocrw',      'CoCrW',        null,             null, 140),
  ('metal-powder', 'Aluminium 7075 Powder',               'powder-al-7075',    '7075',         'A97075',         null, 160),
  ('metal-powder', 'Aluminium 99.5 Powder',               'powder-al-995',     '99.5',         'A91050',         null, 170),
  ('metal-powder', 'Tungsten Powder',                     'powder-tungsten',   'W',            null,             null, 180),
  ('metal-powder', 'Aluminium Oxide Nanopowder',          'powder-al2o3-nano', 'Al2O3',        null,             null, 190)
) as v(cat_slug, name, slug, grade, uns, tm, sort_order)
join product_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- Existing grades: names, grades, UNS and order, set explicitly so a re-run converges.
update products p
   set name              = v.name,
       grade_designation = v.grade,
       uns_number        = v.uns,
       sort_order        = v.sort_order
  from (values
    ('powder-ss316l',       'SS 316L Metal Powder',              '316L',              'S31603',           10),
    ('powder-17-4ph',       '17-4PH Stainless Steel Powder',     '17-4PH',            'S17400',           20),
    ('powder-15-5ph',       '15-5PH Stainless Steel Powder',     '15-5PH',            'S15500',           30),
    ('powder-h13',          'H13 Tool Steel Powder',             'H13',               'T20813',           40),
    ('powder-ms1',          'MS1 Maraging Steel Powder',         'MS1',               null,               50),
    ('powder-inconel-718',  'Inconel 718 Metal Powder',          '718',               'N07718',           60),
    ('powder-inconel-625',  'Inconel 625 Metal Powder',          '625',               'N06625',           70),
    ('powder-inconel-939',  'Inconel 939 Metal Powder',          '939',               null,               80),
    ('powder-ti64',         'Ti-6Al-4V Grade 5 Metal Powder',    'Grade 5',           'R56400',           90),
    ('powder-ti64-eli',     'Ti-6Al-4V Grade 23 ELI Metal Powder','Grade 23 ELI',     'R56401, R56407',  100),
    ('powder-cpti-gr2',     'CP Titanium Grade 1 and 2 Powder',  'Grade 1 / Grade 2', 'R50250 / R50400', 110),
    ('powder-cocrmo',       'CoCrMo Metal Powder',               'CoCrMo (F75)',      'R30075',          120),
    ('powder-cocrwmo',      'CoCrWMo Dental Alloy Powder',       'CoCrWMo',           null,              130),
    ('powder-cocrw',        'CoCrW Dental Alloy Powder',         'CoCrW',             null,              140),
    ('powder-alsi10mg',     'AlSi10Mg Metal Powder',             'AlSi10Mg',          null,              150),
    ('powder-al-7075',      'Aluminium 7075 Powder',             '7075',              'A97075',          160),
    ('powder-al-995',       'Aluminium 99.5 Powder',             '99.5',              'A91050',          170),
    ('powder-tungsten',     'Tungsten Powder',                   'W',                 null,              180),
    ('powder-al2o3-nano',   'Aluminium Oxide Nanopowder',        'Al2O3',             null,              190)
  ) as v(slug, name, grade, uns, sort_order)
 where p.slug = v.slug;

commit;
