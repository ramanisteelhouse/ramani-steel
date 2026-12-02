-- =====================================================================
-- 0009 — Metal powder: plainer cobalt-chrome names, MS1 UNS, category name
--
-- The site already applies these over the database rows
-- (src/lib/powder-designations.ts), so running this only brings the database
-- into line. Safe to run more than once.
-- Project wvtyxctgogdluknzawwm.
-- =====================================================================

begin;

update products set name = 'CoCrWMo Alloy Powder' where slug = 'powder-cocrwmo';
update products set name = 'CoCrW Alloy Powder'   where slug = 'powder-cocrw';
update products set uns_number = 'K93120'         where slug = 'powder-ms1';
update product_categories set name = 'Metal Powders for Additive Manufacturing' where slug = 'metal-powder';
update product_categories set summary = 'Gas-atomised and plasma-atomised spherical metal powder for additive manufacturing, in stainless and tool steel, nickel, titanium, cobalt, aluminium and tungsten grades. Seventeen come with technical datasheets, and we also supply an alumina nanopowder for composites and coatings.' where slug = 'metal-powder';

commit;
