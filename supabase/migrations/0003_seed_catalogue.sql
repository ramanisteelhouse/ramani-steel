-- Seed data.
--
-- Everything here traces to BUSINESS_REQUIREMENTS.md §1 (the brochure and company
-- documents) or to published UNS/ASTM designations. Nothing is invented.
--
-- Products seed as PUBLISHED, but only carry what is verifiable: grade name, UNS
-- designation, category and trademark owner. That is genuine supply information and
-- not a thin page. What they deliberately do NOT carry is per-grade forms, sizes,
-- MOQ, lead time or chemistry — none of that is verified yet, so the columns stay
-- null and the UI omits those sections rather than inventing them.
--
-- This mirrors src/lib/data/catalogue.ts, which is the build-time fallback used
-- before the database is provisioned. Keep the two in step until the fallback is
-- retired.

-- ---------------------------------------------------------------------------
-- Site settings
-- ---------------------------------------------------------------------------

insert into site_settings (
  id, company_name, address_line, city, state, postal_code, country,
  phone_primary, phone_secondary, email_primary,
  whatsapp_number, gst_number, cin_number, iec_code, social_links
) values (
  true,
  'Ramani Steel House',
  '65/73, C.P. Tank Road',
  'Mumbai', 'Maharashtra', '400004', 'India',
  '+912222421388', '+912266362224', 'info@ramanisteel.com',
  null,   -- [CONTENT REQUIRED] WhatsApp business number
  '27AAAFR8488B1Z1',  -- verified against the Form GST REG-06 certificate
  null,   -- [CONTENT REQUIRED] CIN (partnership firm may not have one)
  '0393066606',  -- DGFT Importer-Exporter Code certificate, issued 1993
  '{}'::jsonb  -- [CONTENT REQUIRED] social profiles for Organization sameAs
);

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------

insert into product_categories (name, slug, summary, sort_order, status) values
  ('Pure Nickel', 'pure-nickel',
   'Commercially pure nickel in grades 200, 201, N6 and 270, held in Mumbai stock for chemical, chlor-alkali, electrical and battery applications.', 10, 'published'),
  ('Nickel Alloys & Super Alloys', 'nickel-alloys',
   'Nickel-based alloys and super alloys for high-temperature and corrosive service, covering the Inconel, Incoloy, Monel, Hastelloy and Nimonic families.', 20, 'published'),
  ('Titanium & Titanium Alloys', 'titanium',
   'Commercially pure titanium and titanium alloys from Grade 1 through Grade 23, for aerospace, chemical processing and medical applications.', 30, 'published'),
  ('Stainless Steel', 'stainless-steel',
   'Austenitic stainless steel in the 300 series, including the low-carbon, high-carbon and stabilised grades used across process and construction industries.', 40, 'published'),
  ('Duplex & Super Duplex', 'duplex-super-duplex',
   'Duplex and super duplex stainless steel for chloride-bearing and high-strength service, together with the precipitation-hardening grades.', 50, 'published'),
  ('6Mo Stainless Steel', '6mo-stainless',
   'Super-austenitic 6-molybdenum stainless steel for seawater, desalination and high-chloride duty where 316L is not sufficient.', 60, 'published'),
  ('Special Stainless Steel', 'special-stainless',
   'Heat-resistant and specialised corrosion-resistant stainless grades for furnace, kiln and aggressive chemical environments.', 70, 'published'),
  ('Busbars & Nickel Strip', 'busbars',
   'Nickel strip punched to your cell layout, plus copper, aluminium, nickel-plated and clad busbars for lithium-ion packs in EV, solar and energy storage.', 80, 'published'),
  ('Metal Powder for AM', 'metal-powder',
   'Gas-atomised, spherical metal powder for additive manufacturing — nine alloys across iron, nickel, titanium, cobalt and aluminium, stocked in five particle size cuts.', 90, 'published');

-- Sub-categories under Nickel Alloys
insert into product_categories (parent_id, name, slug, summary, sort_order, status)
select id, v.name, v.slug, v.summary, v.sort_order, 'published'
from product_categories, (values
  ('Inconel',   'inconel',   'Nickel-chromium alloys for high-temperature strength and oxidation resistance.', 10),
  ('Incoloy',   'incoloy',   'Nickel-iron-chromium alloys for high-temperature and sour-service environments.', 20),
  ('Monel',     'monel',     'Nickel-copper alloys for seawater, brine and reducing-acid service.', 30),
  ('Hastelloy', 'hastelloy', 'Nickel-molybdenum and nickel-chromium-molybdenum alloys for the most aggressive reducing and mixed acids.', 40),
  ('Nimonic',   'nimonic',   'Nickel-chromium creep-resistant alloys for load-bearing service at temperature.', 50)
) as v(name, slug, summary, sort_order)
where product_categories.slug = 'nickel-alloys';

-- ---------------------------------------------------------------------------
-- Industries (the eight named on the brochure)
-- ---------------------------------------------------------------------------

insert into industries (name, slug, summary, sort_order, status) values
  ('Aerospace', 'aerospace',
   'Titanium, nickel super alloys and precipitation-hardening stainless for airframe, engine and fastener applications.', 10, 'published'),
  ('Oil & Gas', 'oil-and-gas',
   'Duplex, super duplex, 6Mo and nickel alloys for downhole, offshore and sour-service conditions.', 20, 'published'),
  ('Chemical', 'chemical',
   'Corrosion-resistant alloys for reactors, heat exchangers and piping in acid and chloride service.', 30, 'published'),
  ('Pharmaceutical', 'pharmaceutical',
   'Hygienic-grade stainless steel and nickel alloys for process vessels, piping and clean-in-place systems.', 40, 'published'),
  ('Automobile', 'automobile',
   'Stainless steel, nickel strip and precision components for vehicle systems and battery assemblies.', 50, 'published'),
  ('EV Battery', 'ev-battery',
   'Nickel strip, busbars and clad conductors for lithium-ion cell interconnection in EV, solar and energy storage packs.', 60, 'published'),
  ('Construction', 'construction',
   'Structural and architectural stainless steel for building, infrastructure and cladding applications.', 70, 'published'),
  ('Electrical', 'electrical',
   'Pure nickel, copper and plated conductors for electrical connection, contact and current-carrying components.', 80, 'published');

-- ---------------------------------------------------------------------------
-- Products
--
-- Grade names are exactly as printed in the brochure. UNS numbers are filled only
-- where independently verifiable; left null otherwise rather than guessed.
-- All seed as draft: see the header note.
-- ---------------------------------------------------------------------------

insert into products (category_id, name, slug, grade_designation, uns_number, trademark_owner, sort_order, status)
select c.id, v.name, v.slug, v.grade, v.uns, v.tm, v.sort_order, 'published'
from (values
  -- Pure Nickel
  ('pure-nickel', 'Nickel 200',  'nickel-200',  '200',  'N02200', null, 10),
  ('pure-nickel', 'Nickel 201',  'nickel-201',  '201',  'N02201', null, 20),
  ('pure-nickel', 'Nickel N6',   'nickel-n6',   'N6',   null,     null, 30),
  ('pure-nickel', 'Nickel 270',  'nickel-270',  '270',  'N02270', null, 40),

  -- Inconel (registered trademark of Special Metals Corporation)
  ('inconel', 'Inconel 600',   'inconel-600',   '600',   'N06600', 'Special Metals Corporation', 10),
  ('inconel', 'Inconel 601',   'inconel-601',   '601',   'N06601', 'Special Metals Corporation', 20),
  ('inconel', 'Inconel 602CA', 'inconel-602ca', '602CA', 'N06025', 'Special Metals Corporation', 30),
  ('inconel', 'Inconel 617',   'inconel-617',   '617',   'N06617', 'Special Metals Corporation', 40),
  ('inconel', 'Inconel 625',   'inconel-625',   '625',   'N06625', 'Special Metals Corporation', 50),
  ('inconel', 'Inconel 626',   'inconel-626',   '626',   null,     'Special Metals Corporation', 60),
  ('inconel', 'Inconel 718',   'inconel-718',   '718',   'N07718', 'Special Metals Corporation', 70),
  ('inconel', 'Inconel 725',   'inconel-725',   '725',   'N07725', 'Special Metals Corporation', 80),
  ('inconel', 'Inconel X-750', 'inconel-x750',  'X-750', 'N07750', 'Special Metals Corporation', 90),
  ('inconel', 'Inconel 751',   'inconel-751',   '751',   'N07751', 'Special Metals Corporation', 100),

  -- Incoloy (registered trademark of Special Metals Corporation)
  ('incoloy', 'Incoloy 330',   'incoloy-330',   '330',   'N08330', 'Special Metals Corporation', 10),
  ('incoloy', 'Incoloy 800',   'incoloy-800',   '800',   'N08800', 'Special Metals Corporation', 20),
  ('incoloy', 'Incoloy 800H',  'incoloy-800h',  '800H',  'N08810', 'Special Metals Corporation', 30),
  ('incoloy', 'Incoloy 800HT', 'incoloy-800ht', '800HT', 'N08811', 'Special Metals Corporation', 40),
  ('incoloy', 'Incoloy 825',   'incoloy-825',   '825',   'N08825', 'Special Metals Corporation', 50),
  ('incoloy', 'Incoloy 909',   'incoloy-909',   '909',   'N19909', 'Special Metals Corporation', 60),
  ('incoloy', 'Incoloy 925',   'incoloy-925',   '925',   'N09925', 'Special Metals Corporation', 70),

  -- Monel (registered trademark of Special Metals Corporation)
  ('monel', 'Monel K-400', 'monel-k400', 'K-400', null,     'Special Metals Corporation', 10),
  ('monel', 'Monel K-405', 'monel-k405', 'K-405', 'N04405', 'Special Metals Corporation', 20),
  ('monel', 'Monel K-500', 'monel-k500', 'K-500', 'N05500', 'Special Metals Corporation', 30),

  -- Hastelloy (registered trademark of Haynes International)
  ('hastelloy', 'Hastelloy C276',  'hastelloy-c276',  'C276',  'N10276', 'Haynes International, Inc.', 10),
  ('hastelloy', 'Hastelloy C22',   'hastelloy-c22',   'C22',   'N06022', 'Haynes International, Inc.', 20),
  ('hastelloy', 'Hastelloy C4',    'hastelloy-c4',    'C4',    'N06455', 'Haynes International, Inc.', 30),
  ('hastelloy', 'Hastelloy C2000', 'hastelloy-c2000', 'C2000', 'N06200', 'Haynes International, Inc.', 40),
  ('hastelloy', 'Hastelloy X',     'hastelloy-x',     'X',     'N06002', 'Haynes International, Inc.', 50),
  ('hastelloy', 'Hastelloy B3',    'hastelloy-b3',    'B3',    'N10675', 'Haynes International, Inc.', 60),
  ('hastelloy', 'Hastelloy G',     'hastelloy-g',     'G',     null,     'Haynes International, Inc.', 70),

  -- Nimonic (registered trademark of Special Metals Corporation)
  ('nimonic', 'Nimonic 75',  'nimonic-75',  '75',  'N06075', 'Special Metals Corporation', 10),
  ('nimonic', 'Nimonic 80A', 'nimonic-80a', '80A', 'N07080', 'Special Metals Corporation', 20),
  ('nimonic', 'Nimonic 90',  'nimonic-90',  '90',  'N07090', 'Special Metals Corporation', 30),

  -- Titanium
  ('titanium', 'Titanium Grade 1',  'titanium-grade-1',  'Grade 1',  'R50250', null, 10),
  ('titanium', 'Titanium Grade 2',  'titanium-grade-2',  'Grade 2',  'R50400', null, 20),
  ('titanium', 'Titanium Grade 3',  'titanium-grade-3',  'Grade 3',  'R50550', null, 30),
  ('titanium', 'Titanium Grade 4',  'titanium-grade-4',  'Grade 4',  'R50700', null, 40),
  ('titanium', 'Titanium Grade 5 (Ti-6Al-4V)', 'titanium-grade-5', 'Grade 5', 'R56400', null, 50),
  ('titanium', 'Titanium Grade 6',  'titanium-grade-6',  'Grade 6',  'R54520', null, 60),
  ('titanium', 'Titanium Grade 7',  'titanium-grade-7',  'Grade 7',  'R52400', null, 70),
  ('titanium', 'Titanium Grade 9',  'titanium-grade-9',  'Grade 9',  'R56320', null, 80),
  ('titanium', 'Titanium Grade 12', 'titanium-grade-12', 'Grade 12', 'R53400', null, 90),
  ('titanium', 'Titanium Grade 23 (Ti-6Al-4V ELI)', 'titanium-grade-23', 'Grade 23', 'R56407', null, 100),

  -- Stainless Steel
  ('stainless-steel', 'Stainless Steel 303',  'stainless-steel-303',  '303',  'S30300', null, 10),
  ('stainless-steel', 'Stainless Steel 304',  'stainless-steel-304',  '304',  'S30400', null, 20),
  ('stainless-steel', 'Stainless Steel 304H', 'stainless-steel-304h', '304H', 'S30409', null, 30),
  ('stainless-steel', 'Stainless Steel 304L', 'stainless-steel-304l', '304L', 'S30403', null, 40),
  ('stainless-steel', 'Stainless Steel 309S', 'stainless-steel-309s', '309S', 'S30908', null, 50),
  ('stainless-steel', 'Stainless Steel 310',  'stainless-steel-310',  '310',  'S31000', null, 60),
  ('stainless-steel', 'Stainless Steel 310S', 'stainless-steel-310s', '310S', 'S31008', null, 70),
  ('stainless-steel', 'Stainless Steel 316',  'stainless-steel-316',  '316',  'S31600', null, 80),
  ('stainless-steel', 'Stainless Steel 316L', 'stainless-steel-316l', '316L', 'S31603', null, 90),
  ('stainless-steel', 'Stainless Steel 317L', 'stainless-steel-317l', '317L', 'S31703', null, 100),
  ('stainless-steel', 'Stainless Steel 321H', 'stainless-steel-321h', '321H', 'S32109', null, 110),
  ('stainless-steel', 'Stainless Steel 347H', 'stainless-steel-347h', '347H', 'S34709', null, 120),

  -- Duplex / Super Duplex / PH
  ('duplex-super-duplex', 'Duplex 2205 (S31803)',      'duplex-2205',       '2205',  'S31803', null, 10),
  ('duplex-super-duplex', 'Super Duplex 2507 (S32750)','super-duplex-32750','32750', 'S32750', null, 20),
  ('duplex-super-duplex', 'Super Duplex S32760',       'super-duplex-32760','32760', 'S32760', null, 30),
  ('duplex-super-duplex', '17-4PH (SUS 630)',          '17-4ph',            '17-4PH','S17400', null, 40),
  ('duplex-super-duplex', '15-5PH',                    '15-5ph',            '15-5PH','S15500', null, 50),
  ('duplex-super-duplex', 'XM-19 (Nitronic 50)',       'xm-19',             'XM-19', 'S20910', null, 60),

  -- 6Mo super-austenitic
  ('6mo-stainless', '904L',      '904l',      '904L',    'N08904', null, 10),
  ('6mo-stainless', '254 SMO',   '254-smo',   '254 SMO', 'S31254', 'Outokumpu', 20),
  ('6mo-stainless', 'SMO 654',   'smo-654',   'SMO 654', 'S32654', 'Outokumpu', 30),
  ('6mo-stainless', 'AL-6XN',    'al-6xn',    'AL-6XN',  'N08367', 'ATI Properties, Inc.', 40),
  ('6mo-stainless', 'Alloy 926', 'alloy-926', '926',     'N08926', null, 50),

  -- Special stainless
  ('special-stainless', 'Alloy 330',   'alloy-330',   '330',   'N08330', null, 10),
  ('special-stainless', 'Alloy 20',    'alloy-20',    '20',    'N08020', null, 20),
  ('special-stainless', 'Alloy 28',    'alloy-28',    '28',    'N08028', null, 30),
  ('special-stainless', 'Alloy 31',    'alloy-31',    '31',    'N08031', null, 40),
  ('special-stainless', 'Alloy 59',    'alloy-59',    '59',    'N06059', null, 50),
  ('special-stainless', 'Alloy 253MA', 'alloy-253ma', '253MA', 'S30815', 'Outokumpu', 60),

  -- Nickel strip, indexed by CELL FORMAT rather than material type. The sister
  -- site nickelbusbar.com lists the same physical products as pure/plated/custom;
  -- splitting them by the cell they fit produces pages answering a different
  -- question instead of near-duplicates competing with that site.
  ('busbars', 'Nickel Strip for 18650 Cells', 'nickel-strip-18650',           null, 'N02200', null, 10),
  ('busbars', 'Nickel Strip for 21700 Cells', 'nickel-strip-21700',           null, 'N02200', null, 20),
  ('busbars', 'Nickel Strip for 26650 Cells', 'nickel-strip-26650',           null, 'N02200', null, 30),
  ('busbars', 'Nickel Strip for 32650 Cells', 'nickel-strip-32650',           null, 'N02200', null, 40),
  ('busbars', 'Nickel Strip for 32700 Cells', 'nickel-strip-32700',           null, 'N02200', null, 50),
  ('busbars', 'Plain Nickel Strip',           'plain-nickel-strip',           null, 'N02200', null, 60),

  -- Busbars
  ('busbars', 'Nickel Busbar',                'nickel-busbar',                null, null, null, 70),
  ('busbars', 'Copper Busbar',                'copper-busbar',                null, null, null, 80),
  ('busbars', 'Aluminium Busbar',             'aluminium-busbar',             null, null, null, 90),
  ('busbars', 'Nickel Plated Copper Busbar',  'nickel-plated-copper-busbar',  null, null, null, 100),
  ('busbars', 'Nickel Plated Steel Busbar',   'nickel-plated-steel-busbar',   null, null, null, 110),
  ('busbars', 'Nickel-Copper Sandwich Busbar','nickel-copper-sandwich-busbar',null, null, null, 120),

  -- Metal powder for additive manufacturing.
  -- A RECENT line: do not attach the "52 years" heritage claim or the Nippon
  -- Steel partnership to it. UNS numbers are the wrought equivalents; powder is
  -- specified by its own ASTM F-series standard, held in src/lib/specs.ts.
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
join product_categories c on c.slug = v.cat_slug;

-- ---------------------------------------------------------------------------
-- Navigation
-- ---------------------------------------------------------------------------

insert into navigation (label, href, sort_order) values
  ('Products',    '/products',       10),
  ('Industries',  '/industries',     20),
  ('About',       '/about',          30),
  ('Quality',     '/quality',        40),
  ('Capability',  '/infrastructure', 50),
  ('Resources',   '/resources',      60),
  ('Contact',     '/contact',        70);

-- ---------------------------------------------------------------------------
-- Legacy URL redirects
--
-- The current ramanisteel.com is static HTML. These URLs carry whatever authority
-- the domain has and must not 404 after cutover. See SEO_STRATEGY.md §4.
--
-- INCOMPLETE BY DESIGN: this covers only what the live navigation exposes. Crawl the
-- full live site before launch and add every remaining URL.
-- ---------------------------------------------------------------------------

insert into redirects (from_path, to_path, status_code, note) values
  ('/stainless.html',       '/products/stainless-steel',      301, 'legacy nav'),
  ('/duplex.html',          '/products/duplex-super-duplex',  301, 'legacy nav'),
  ('/Nickel_Alloys.html',   '/products/nickel-alloys',        301, 'legacy nav'),
  ('/titanium.html',        '/products/titanium',             301, 'legacy nav'),
  ('/strips-busbars.html',  '/products/busbars',              301, 'legacy nav'),
  ('/coil.html',            '/products',                      301, 'form landing page pending'),
  ('/sheets-plates.html',   '/products',                      301, 'form landing page pending'),
  ('/round-bars.html',      '/products',                      301, 'form landing page pending'),
  ('/pipes-tubes.html',     '/products',                      301, 'form landing page pending'),
  ('/quality.html',         '/quality',                       301, 'legacy nav'),
  ('/certificates.html',    '/quality',                       301, 'legacy page now 404s upstream'),
  ('/enquiry.html',         '/request-quote',                 301, 'legacy nav'),
  ('/contact.html',         '/contact',                       301, 'legacy nav'),
  ('/about.html',           '/about',                         301, 'legacy nav'),
  ('/index.html',           '/',                              301, 'legacy nav');
  -- '/scrap.html' deliberately omitted: pending a decision on whether scrap is still a line.
