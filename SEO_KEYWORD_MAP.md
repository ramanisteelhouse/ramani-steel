# SEO keyword map and competitor findings

Companion to `SEO_STRATEGY.md`. That file says what the domain may rank for; this one
says which search belongs to which page, what the pages that rank today look like, and
what we do differently. The copy itself lives in `src/lib/seo-pages.ts`.

Research date: 15 October 2026. Competitor pages were fetched and read directly. Search
results came from a web search and show who appears for each query, not their traffic.
Traffic and rankings are not known to us; Google Search Console will give our own.

## 1. What ranks for our searches

Searching the buying phrases ("titanium round bar stockist in Mumbai", "Inconel 625 plate
stockist Mumbai", "Hastelloy C276 sheet supplier Mumbai", "nickel strip 18650 supplier
India", "super duplex 2507 plate supplier India") returns mostly **B2B directory listings**,
not company websites:

| Who appears | Examples | What they have |
|---|---|---|
| Marketplaces | IndiaMART, TradeIndia, GlobalLinker, aajjo, enggpro, Kompass | Huge page counts, one product per URL, a price on the listing ("₹1,200/kg"), city in the title, many sellers per page, strong domain authority |
| Specialist company sites | Neptune Alloys, Parag Metals, Virwadia Steels, Bhansali Exports | One long page per product (1,200 to 3,600 words), title = product + "Supplier/Stockist" + place, specification table, uses, many internal links |
| Paid ads | Shaanxi Dongyu Titanium (China) | Pays for "titanium rod manufacturer" in Mumbai searches; its landing page has no H1 and a company-name meta description |

The takeaway: we are not up against one rival, we are up against directories that win on
authority and breadth. A company site wins on the specific, long-tail search where it has
a better answer than a listing — a named grade, form and standard, with the facts a buyer
needs on the page.

## 2. Pages analysed

| Page | Title (chars) | H1 | Words | Schema | Notes |
|---|---|---|---|---|---|
| IndiaMART "Titanium Round Bar" category | "Titanium Round Bar - Ti round bar Latest Price, Manufacturers & Suppliers" (73) | Titanium Metal Round Bar | 1,760 | BreadcrumbList | "Latest price" in the title, 29 product listings, "Mumbai" ×30 |
| TradeIndia product page | "Titanium Round Bar at 1400.00 INR in Mumbai, Maharashtra \| Shree Rajendra Steels" (80) | Product-specific | 1,028 | Product, Breadcrumb | Price in the title and the H2 |
| Neptune Alloys, titanium sheet & plate | "Titanium Sheet & Plate Supplier, Dealer, and Stockist in India - Neptune Alloys" (79) | Matches the title | 3,585 | Product | "supplier" ×125, ASTM ×36, no Open Graph, no FAQ |
| Parag Metals, titanium sheets | "Titanium Sheets Suppliers & Manufacturers in India \| Parag Metals" (65) | Titanium Sheets Supplier in India | 1,356 | Org, WebSite, Breadcrumb, Article | 15 headings: "What is…", advantages, uses, specification |
| Virwadia Steels, titanium | "BEST TITANIUM SUPPLIERS GRADE 2\|5\|7\|9\|12 IN CHENNAI" (51) | TITANIUM SUPPLIERS | 2,042 | Org, WebSite, Article | Grades in the title; "Mumbai" only twice |
| Bhansali Exports, round bar | "Titanium Round Bar Manufacturer, Supplier in Mumbai, India" (59) | Titanium Round Bar | 1,224 | none | Exact-match title and URL, 126 internal links, specification table; copy error (a stainless-steel section on a titanium page) |
| Dytimetal (paid ad landing page) | "Titanium bar / rod-Shaanxi Dongyu Titanium Industry Co. Ltd" | none | 965 | Product, Breadcrumb | No H1, meta description is the company name, 23 scripts, ~2 s load |

## 3. Why they rank

1. **Exact-match naming.** The product, the role and the city sit in the title, the URL and
   the H1 together ("Titanium Round Bar Manufacturer, Supplier in Mumbai, India").
2. **A specification table on the page.** Standards, diameter or thickness range, finishes,
   tolerances. This is what a buyer is looking for and what a listing rarely has.
3. **Length and structure.** 1,200 to 3,600 words under "What is…", types, specification,
   uses, advantages headings.
4. **Internal link depth.** Every product page links to every other from a menu or footer.
5. **Authority and age.** The directories have it; several company sites have years of it.
   We cannot copy this — it is built with listings, mentions and time.
6. **Price on the page** (directories) — a strong buying signal. We do not publish a rate, so
   we answer "what decides the price" instead (a FAQ on each titanium form page).

Weak points we can use: most have no or thin structured data, no Open Graph tags, no FAQ
markup, slow pages, copy errors, and no named standard per grade.

## 4. Rules that stop our pages competing with each other

- **One primary search per URL.** The list below gives each page one.
- **The family page owns the head term** ("Inconel stockist Mumbai"); **its grades own the
  specific searches** ("Inconel 625 ASTM B443"); the family page lists its grades and
  links to them, the grade pages link back.
- **The form pages own "titanium {form}"**; the **grade pages own "{grade} {form}"**.
- **The home page owns the brand and the broad company search**, not a product.
- **Industry pages answer "what material for X"**, not "who sells Y".
- **The glossary owns "what is…"** questions; the commercial pages link to it.
- **Busbar and nickel-strip pages are organised by cell format** (18650, 21700, …) so this
  site and nickelbusbar.com rank for different searches (see `SEO_STRATEGY.md` §1).

## 5. Keyword map

Intent: **T** transactional (wants a supplier now), **C** commercial investigation
(comparing), **I** informational, **B** brand. All are long-tail or specific by design; the
broad terms ("titanium", "stainless steel") are left alone.

### Titanium

| # | Search | Intent | Page |
|---|---|---|---|
| 1 | titanium round bar stockist in Mumbai | T | /products/titanium-round-bars/ |
| 2 | titanium round bar supplier India | T | /products/titanium-round-bars/ |
| 3 | titanium rod stockist Mumbai | T | /products/titanium-round-bars/ |
| 4 | titanium bar ASTM B348 | T | /products/titanium-round-bars/ |
| 5 | titanium sheet supplier Mumbai | T | /products/titanium-sheets/ |
| 6 | titanium sheet ASTM B265 grade 2 | T | /products/titanium-sheets/ |
| 7 | titanium sheet price per kg India | T | /products/titanium-sheets/ (price FAQ) |
| 8 | titanium plate stockist India | T | /products/titanium-plates/ |
| 9 | titanium grade 2 stockist Mumbai | T | /products/titanium/titanium-grade-2/ |
| 10 | titanium grade 5 Ti-6Al-4V sheet supplier India | T | /products/titanium/titanium-grade-5/ |
| 11 | titanium grade 7 round bar | T | /products/titanium/titanium-grade-7/ |
| 12 | titanium grade 4 sheet India | T | /products/titanium/titanium-grade-4/ |
| 13 | titanium stockist Mumbai grade 2 5 7 | T | /products/titanium/ |

### Nickel alloys

| # | Search | Intent | Page |
|---|---|---|---|
| 14 | Inconel 625 plate stockist Mumbai | T | /products/inconel/inconel-625/ |
| 15 | Inconel 718 supplier India | T | /products/inconel/inconel-718/ |
| 16 | Inconel 600 sheet supplier Mumbai | T | /products/inconel/inconel-600/ |
| 17 | Inconel 601 stockist India | T | /products/inconel/inconel-601/ |
| 18 | Inconel stockist Mumbai | T | /products/inconel/ |
| 19 | Hastelloy C276 sheet supplier Mumbai | T | /products/hastelloy/hastelloy-c276/ |
| 20 | Hastelloy C22 plate supplier India | T | /products/hastelloy/hastelloy-c22/ |
| 21 | Hastelloy stockist Mumbai | T | /products/hastelloy/ |
| 22 | Monel 400 sheet supplier Mumbai | T | /products/monel/ and the K-400 grade page |
| 23 | Incoloy 825 plate stockist India | T | /products/incoloy/ and the 825 grade page |
| 24 | Incoloy 800H supplier Mumbai | T | the 800H grade page |
| 25 | Nickel 200 201 supplier Mumbai | T | /products/pure-nickel/ |
| 26 | nickel alloys stockist Mumbai | T | /products/nickel-alloys/ |

### Duplex and stainless

| # | Search | Intent | Page |
|---|---|---|---|
| 27 | super duplex 2507 plate stockist India | T | /products/duplex-super-duplex/super-duplex-32750/ |
| 28 | duplex 2205 plate supplier Mumbai | T | /products/duplex-super-duplex/duplex-2205/ |
| 29 | super duplex S32760 supplier India | T | /products/duplex-super-duplex/super-duplex-32760/ |
| 30 | 17-4PH bar supplier India | T | /products/duplex-super-duplex/17-4ph/ |
| 31 | 254 SMO plate supplier India | T | /products/6mo-stainless/ |
| 32 | 904L stainless plate stockist India | T | the 904L grade page |
| 33 | 316L stainless steel plate stockist Mumbai | T | the 316L grade page |
| 34 | stainless steel 304 316L stockist Mumbai | T | /products/stainless-steel/ |

### Battery, busbars and powder (made in-house, or stocked)

| # | Search | Intent | Page |
|---|---|---|---|
| 35 | nickel strip 18650 battery supplier India | T | /products/busbars/nickel-strip-18650/ |
| 36 | nickel strip 21700 cell | T | /products/busbars/nickel-strip-21700/ |
| 37 | pure nickel strip 0.15 mm battery pack | T | /products/busbars/plain-nickel-strip/ |
| 38 | nickel busbar manufacturer India | T | /products/busbars/nickel-busbar/ |
| 39 | nickel plated copper busbar EV battery | T | /products/busbars/nickel-plated-copper-busbar/ |
| 40 | nickel strip and busbar manufacturer Mumbai | T | /products/busbars/ |
| 41 | metal powder for 3D printing India | T | /products/metal-powder/ |
| 42 | Ti-6Al-4V powder supplier India | T | /products/metal-powder/powder-ti64/ |
| 43 | Inconel 718 powder additive manufacturing | T | /products/metal-powder/powder-inconel-718/ |
| 44 | SS316L powder supplier India | T | /products/metal-powder/powder-ss316l/ |
| 45 | CoCrMo powder supplier India | T | /products/metal-powder/powder-cocrmo/ |

### Industry, trust and brand

| # | Search | Intent | Page |
|---|---|---|---|
| 46 | AS9120 certified metal stockist India | C | /quality/ |
| 47 | aerospace titanium nickel alloy stockist India | C | /industries/aerospace/ |
| 48 | duplex super duplex for oil and gas India | C | /industries/oil-and-gas/ |
| 49 | Hastelloy Inconel for chemical plant | C | /industries/chemical/ |
| 50 | EV battery nickel strip busbar manufacturer | T | /industries/ev-battery/ |
| — | Ramani Steel House, Ramani Steel Mumbai | B | / and /about/ |
| — | what is a UNS number, duplex vs super duplex | I | /glossary/ |

## 6. What changed on the pages

- **Home:** title and H1 now say "Nickel Alloys, Titanium and Stainless Steel Stockist in Mumbai".
- **Category pages** (titanium, nickel alloys, Inconel, Incoloy, Monel, Hastelloy, Nimonic,
  pure nickel, stainless, duplex, 6Mo, special stainless, busbars, powder): a title with the
  grades a buyer searches, a description listing the grades, and an H1 in the same words.
- **Titanium form pages:** "titanium round bar / sheet / plate stockist" in the title with the
  ASTM standard, a description, an H1, and a price FAQ ("What decides the price of…").
- **Grade pages:** the governing standard is in the title where it fits ("Inconel 625 ASTM
  B443 Stockist in Mumbai"); the H1 carries the role and city; a duplicated "(UNS …)" in
  descriptions is removed.
- **Industry pages, About, Quality, Products:** specific titles, descriptions and H1s.

## 7. Gaps and next content (not done yet)

1. **Comparison pages** for the "C" searches: Grade 2 vs Grade 5 titanium, duplex 2205 vs
   super duplex 2507, Inconel 625 vs 718, 316L vs 904L. Facts already on the site.
2. **Listings that point here.** IndiaMART and TradeIndia profiles exist; each product
   listing should link to the matching page above, with the same name, address and phone.
3. **A weight or size calculator** (Bhansali, Parag and Neptune all use calculators or charts
   as link magnets). The weight charts already exist as tables.
4. **Reviews.** None yet; a Google Business Profile and genuine customer reviews are the
   largest gap against the directories.
5. **Measure.** Add Search Console and GA4 once the site is live; re-run this analysis in
   three months against our own impressions and positions.
