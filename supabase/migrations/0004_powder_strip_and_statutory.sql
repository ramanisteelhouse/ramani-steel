-- Incremental migration. Run this against a database that already has 0001–0003.
--
-- Adds:
--   1. The verified GST and IEC numbers.
--   2. The Metal Powder for AM category and its nine alloys.
--   3. Nickel strip products indexed by cell format.
--   4. Renames the Busbars category to reflect that strip now sits in it.
--
-- Idempotent: safe to run more than once. Every insert is guarded so a repeat
-- run changes nothing rather than erroring on a duplicate slug.

begin;

-- ---------------------------------------------------------------------------
-- 1. Statutory registrations
--
-- GST read from the Form GST REG-06 Registration Certificate, IEC from the DGFT
-- Importer-Exporter Code certificate (issued 01/04/1993). Both are on the
-- company share; neither is taken from a third-party listing.
--
-- cin_number stays null on purpose: a partnership firm is not registered under
-- the Companies Act and has no CIN.
-- ---------------------------------------------------------------------------

update site_settings
   set gst_number = '27AAAFR8488B1Z1',
       iec_code   = '0393066606'
 where id;

-- ---------------------------------------------------------------------------
-- 2. Categories
-- ---------------------------------------------------------------------------

update product_categories
   set name    = 'Busbars & Nickel Strip',
       summary = 'Nickel strip punched to your cell layout, plus copper, aluminium, nickel-plated and clad busbars for lithium-ion packs in EV, solar and energy storage.'
 where slug = 'busbars';

insert into product_categories (name, slug, summary, sort_order, status)
values (
  'Metal Powder for AM',
  'metal-powder',
  'Gas-atomised, spherical metal powder for additive manufacturing — nine alloys across iron, nickel, titanium, cobalt and aluminium, stocked in five particle size cuts.',
  90,
  'published'
)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- 3. Products
--
-- Nickel strip is indexed by CELL FORMAT rather than by material type. The
-- sister site nickelbusbar.com lists the same physical products as
-- pure / plated / custom; splitting them by the cell they fit produces pages
-- answering a different question instead of near-duplicates competing with it.
--
-- Metal powder is a RECENT line. Do not attach the "52 years" heritage claim or
-- the Nippon Steel partnership to it — that partnership covers hot-rolled plate
-- only. UNS numbers below are the wrought equivalents; powder is specified by
-- its own ASTM F-series standard, held in src/lib/specs.ts.
-- ---------------------------------------------------------------------------

insert into products (category_id, name, slug, grade_designation, uns_number, trademark_owner, sort_order, status)
select c.id, v.name, v.slug, v.grade, v.uns, v.tm, v.sort_order, 'published'
from (values
  ('busbars', 'Nickel Strip for 18650 Cells', 'nickel-strip-18650',           null,           'N02200', null, 10),
  ('busbars', 'Nickel Strip for 21700 Cells', 'nickel-strip-21700',           null,           'N02200', null, 20),
  ('busbars', 'Nickel Strip for 26650 Cells', 'nickel-strip-26650',           null,           'N02200', null, 30),
  ('busbars', 'Nickel Strip for 32650 Cells', 'nickel-strip-32650',           null,           'N02200', null, 40),
  ('busbars', 'Nickel Strip for 32700 Cells', 'nickel-strip-32700',           null,           'N02200', null, 50),
  ('busbars', 'Plain Nickel Strip',           'plain-nickel-strip',           null,           'N02200', null, 60),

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
join product_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

-- Existing busbar rows move down so nickel strip leads the category.
update products p
   set sort_order = p.sort_order + 60
  from product_categories c
 where c.id = p.category_id
   and c.slug = 'busbars'
   and p.slug in (
     'nickel-busbar', 'copper-busbar', 'aluminium-busbar',
     'nickel-plated-copper-busbar', 'nickel-plated-steel-busbar',
     'nickel-copper-sandwich-busbar'
   )
   and p.sort_order < 70;

commit;
