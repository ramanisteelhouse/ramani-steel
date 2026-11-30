/**
 * Build-time catalogue fallback.
 *
 * Mirrors `supabase/migrations/0003_seed_catalogue.sql`. It exists so the site builds
 * and renders before the Supabase project is provisioned, and it is read only when
 * `isSupabaseConfigured()` is false. Once the database is live and the admin owns this
 * content, delete this file and the fallback branches in `src/lib/data/index.ts`.
 *
 * Grade names are exactly as printed in the brochure. UNS numbers appear only where
 * independently verifiable — a missing UNS is left null rather than guessed.
 *
 * Deliberately absent: forms, sizes, MOQ, lead times, chemistry, mechanical properties.
 * None of that is verified for this company yet. See BUSINESS_REQUIREMENTS.md §2.
 */

export type Category = {
  name: string;
  slug: string;
  summary: string;
  parentSlug: string | null;
  sortOrder: number;
  /** From the database's `updated_at`. Null for build-time fallback rows, which
   *  carry no real edit history — the sitemap falls back to build time for those. */
  updatedAt: string | null;
};

export type Product = {
  name: string;
  slug: string;
  categorySlug: string;
  grade: string | null;
  uns: string | null;
  trademarkOwner: string | null;
  sortOrder: number;
  updatedAt: string | null;
};

export type Industry = {
  name: string;
  slug: string;
  summary: string;
  sortOrder: number;
  updatedAt: string | null;
};

/** The literal seed rows, before `updatedAt` is attached by the accessor. */
type CategorySeed = Omit<Category, "updatedAt">;
type ProductSeed = Omit<Product, "updatedAt">;
type IndustrySeed = Omit<Industry, "updatedAt">;

export const CATEGORIES: CategorySeed[] = [
  { slug: "pure-nickel", name: "Pure Nickel", parentSlug: null, sortOrder: 10,
    summary: "Commercially pure nickel in grades 200, 201, N6 and 270, held in Mumbai stock for chemical, chlor-alkali, electrical and battery applications." },
  { slug: "nickel-alloys", name: "Nickel Alloys & Super Alloys", parentSlug: null, sortOrder: 20,
    summary: "Nickel-based alloys and super alloys for high-temperature and corrosive service, covering the Inconel, Incoloy, Monel, Hastelloy and Nimonic families." },
  { slug: "titanium", name: "Titanium & Titanium Alloys", parentSlug: null, sortOrder: 30,
    summary: "Commercially pure titanium and titanium alloys from Grade 1 through Grade 23, for aerospace, chemical processing and medical applications." },
  { slug: "stainless-steel", name: "Stainless Steel", parentSlug: null, sortOrder: 40,
    summary: "Austenitic stainless steel in the 300 series, including the low-carbon, high-carbon and stabilised grades used across process and construction industries." },
  { slug: "duplex-super-duplex", name: "Duplex & Super Duplex", parentSlug: null, sortOrder: 50,
    summary: "Duplex and super duplex stainless steel for chloride-bearing and high-strength service, together with the precipitation-hardening grades." },
  { slug: "6mo-stainless", name: "6Mo Stainless Steel", parentSlug: null, sortOrder: 60,
    summary: "Super-austenitic 6-molybdenum stainless steel for seawater, desalination and high-chloride duty where 316L is not sufficient." },
  { slug: "special-stainless", name: "Special Stainless Steel", parentSlug: null, sortOrder: 70,
    summary: "Heat-resistant and specialised corrosion-resistant stainless grades for furnace, kiln and aggressive chemical environments." },
  { slug: "busbars", name: "Busbars & Nickel Strip", parentSlug: null, sortOrder: 80,
    summary: "Nickel strip punched to your cell layout, plus copper, aluminium, nickel-plated and clad busbars for lithium-ion packs in EV, solar and energy storage." },
  { slug: "metal-powder", name: "Metal Powder for AM", parentSlug: null, sortOrder: 90,
    summary: "Gas-atomised, spherical metal powder for additive manufacturing: stainless and tool steel, nickel, titanium, cobalt, aluminium and tungsten grades, seventeen with technical datasheets, plus an alumina nanopowder for composites and coatings." },

  { slug: "inconel", name: "Inconel", parentSlug: "nickel-alloys", sortOrder: 10,
    summary: "Nickel-chromium alloys for high-temperature strength and oxidation resistance." },
  { slug: "incoloy", name: "Incoloy", parentSlug: "nickel-alloys", sortOrder: 20,
    summary: "Nickel-iron-chromium alloys for high-temperature and sour-service environments." },
  { slug: "monel", name: "Monel", parentSlug: "nickel-alloys", sortOrder: 30,
    summary: "Nickel-copper alloys for seawater, brine and reducing-acid service." },
  { slug: "hastelloy", name: "Hastelloy", parentSlug: "nickel-alloys", sortOrder: 40,
    summary: "Nickel-molybdenum and nickel-chromium-molybdenum alloys for the most aggressive reducing and mixed acids." },
  { slug: "nimonic", name: "Nimonic", parentSlug: "nickel-alloys", sortOrder: 50,
    summary: "Nickel-chromium creep-resistant alloys for load-bearing service at temperature." },
];

const SMC = "Special Metals Corporation";
const HAYNES = "Haynes International, Inc.";
const OUTOKUMPU = "Outokumpu";
const ATI = "ATI Properties, Inc.";

/** [categorySlug, name, slug, grade, uns, trademarkOwner, sortOrder] */
const ROWS: [string, string, string, string | null, string | null, string | null, number][] = [
  ["pure-nickel", "Nickel 200", "nickel-200", "200", "N02200", null, 10],
  ["pure-nickel", "Nickel 201", "nickel-201", "201", "N02201", null, 20],
  ["pure-nickel", "Nickel N6", "nickel-n6", "N6", null, null, 30],
  ["pure-nickel", "Nickel 270", "nickel-270", "270", "N02270", null, 40],

  ["inconel", "Inconel 600", "inconel-600", "600", "N06600", SMC, 10],
  ["inconel", "Inconel 601", "inconel-601", "601", "N06601", SMC, 20],
  ["inconel", "Inconel 602CA", "inconel-602ca", "602CA", "N06025", SMC, 30],
  ["inconel", "Inconel 617", "inconel-617", "617", "N06617", SMC, 40],
  ["inconel", "Inconel 625", "inconel-625", "625", "N06625", SMC, 50],
  ["inconel", "Inconel 626", "inconel-626", "626", null, SMC, 60],
  ["inconel", "Inconel 718", "inconel-718", "718", "N07718", SMC, 70],
  ["inconel", "Inconel 725", "inconel-725", "725", "N07725", SMC, 80],
  ["inconel", "Inconel X-750", "inconel-x750", "X-750", "N07750", SMC, 90],
  ["inconel", "Inconel 751", "inconel-751", "751", "N07751", SMC, 100],

  ["incoloy", "Incoloy 330", "incoloy-330", "330", "N08330", SMC, 10],
  ["incoloy", "Incoloy 800", "incoloy-800", "800", "N08800", SMC, 20],
  ["incoloy", "Incoloy 800H", "incoloy-800h", "800H", "N08810", SMC, 30],
  ["incoloy", "Incoloy 800HT", "incoloy-800ht", "800HT", "N08811", SMC, 40],
  ["incoloy", "Incoloy 825", "incoloy-825", "825", "N08825", SMC, 50],
  ["incoloy", "Incoloy 909", "incoloy-909", "909", "N19909", SMC, 60],
  ["incoloy", "Incoloy 925", "incoloy-925", "925", "N09925", SMC, 70],

  ["monel", "Monel 400", "monel-k400", "400", "N04400", SMC, 10],
  ["monel", "Monel R-405", "monel-k405", "R-405", "N04405", SMC, 20],
  ["monel", "Monel K-500", "monel-k500", "K-500", "N05500", SMC, 30],

  ["hastelloy", "Hastelloy C276", "hastelloy-c276", "C276", "N10276", HAYNES, 10],
  ["hastelloy", "Hastelloy C22", "hastelloy-c22", "C22", "N06022", HAYNES, 20],
  ["hastelloy", "Hastelloy C4", "hastelloy-c4", "C4", "N06455", HAYNES, 30],
  ["hastelloy", "Hastelloy C2000", "hastelloy-c2000", "C2000", "N06200", HAYNES, 40],
  ["hastelloy", "Hastelloy X", "hastelloy-x", "X", "N06002", HAYNES, 50],
  ["hastelloy", "Hastelloy B3", "hastelloy-b3", "B3", "N10675", HAYNES, 60],
  ["hastelloy", "Hastelloy G", "hastelloy-g", "G", null, HAYNES, 70],

  ["nimonic", "Nimonic 75", "nimonic-75", "75", "N06075", SMC, 10],
  ["nimonic", "Nimonic 80A", "nimonic-80a", "80A", "N07080", SMC, 20],
  ["nimonic", "Nimonic 90", "nimonic-90", "90", "N07090", SMC, 30],

  ["titanium", "Titanium Grade 1", "titanium-grade-1", "Grade 1", "R50250", null, 10],
  ["titanium", "Titanium Grade 2", "titanium-grade-2", "Grade 2", "R50400", null, 20],
  ["titanium", "Titanium Grade 3", "titanium-grade-3", "Grade 3", "R50550", null, 30],
  ["titanium", "Titanium Grade 4", "titanium-grade-4", "Grade 4", "R50700", null, 40],
  ["titanium", "Titanium Grade 5 (Ti-6Al-4V)", "titanium-grade-5", "Grade 5", "R56400", null, 50],
  ["titanium", "Titanium Grade 6", "titanium-grade-6", "Grade 6", "R54520", null, 60],
  ["titanium", "Titanium Grade 7", "titanium-grade-7", "Grade 7", "R52400", null, 70],
  ["titanium", "Titanium Grade 9", "titanium-grade-9", "Grade 9", "R56320", null, 80],
  ["titanium", "Titanium Grade 12", "titanium-grade-12", "Grade 12", "R53400", null, 90],
  ["titanium", "Titanium Grade 23 (Ti-6Al-4V ELI)", "titanium-grade-23", "Grade 23", "R56407", null, 100],

  ["stainless-steel", "Stainless Steel 303", "stainless-steel-303", "303", "S30300", null, 10],
  ["stainless-steel", "Stainless Steel 304", "stainless-steel-304", "304", "S30400", null, 20],
  ["stainless-steel", "Stainless Steel 304H", "stainless-steel-304h", "304H", "S30409", null, 30],
  ["stainless-steel", "Stainless Steel 304L", "stainless-steel-304l", "304L", "S30403", null, 40],
  ["stainless-steel", "Stainless Steel 309S", "stainless-steel-309s", "309S", "S30908", null, 50],
  ["stainless-steel", "Stainless Steel 310", "stainless-steel-310", "310", "S31000", null, 60],
  ["stainless-steel", "Stainless Steel 310S", "stainless-steel-310s", "310S", "S31008", null, 70],
  ["stainless-steel", "Stainless Steel 316", "stainless-steel-316", "316", "S31600", null, 80],
  ["stainless-steel", "Stainless Steel 316L", "stainless-steel-316l", "316L", "S31603", null, 90],
  ["stainless-steel", "Stainless Steel 317L", "stainless-steel-317l", "317L", "S31703", null, 100],
  ["stainless-steel", "Stainless Steel 321H", "stainless-steel-321h", "321H", "S32109", null, 110],
  ["stainless-steel", "Stainless Steel 347H", "stainless-steel-347h", "347H", "S34709", null, 120],

  ["duplex-super-duplex", "Duplex 2205 (S31803)", "duplex-2205", "2205", "S31803", null, 10],
  ["duplex-super-duplex", "Super Duplex 2507 (S32750)", "super-duplex-32750", "32750", "S32750", null, 20],
  ["duplex-super-duplex", "Super Duplex S32760", "super-duplex-32760", "32760", "S32760", null, 30],
  ["duplex-super-duplex", "17-4PH (SUS 630)", "17-4ph", "17-4PH", "S17400", null, 40],
  ["duplex-super-duplex", "15-5PH", "15-5ph", "15-5PH", "S15500", null, 50],
  ["duplex-super-duplex", "XM-19 (Nitronic 50)", "xm-19", "XM-19", "S20910", null, 60],

  ["6mo-stainless", "904L", "904l", "904L", "N08904", null, 10],
  ["6mo-stainless", "254 SMO", "254-smo", "254 SMO", "S31254", OUTOKUMPU, 20],
  ["6mo-stainless", "SMO 654", "smo-654", "SMO 654", "S32654", OUTOKUMPU, 30],
  ["6mo-stainless", "AL-6XN", "al-6xn", "AL-6XN", "N08367", ATI, 40],
  ["6mo-stainless", "Alloy 926", "alloy-926", "926", "N08926", null, 50],

  ["special-stainless", "Alloy 330", "alloy-330", "330", "N08330", null, 10],
  ["special-stainless", "Alloy 20", "alloy-20", "20", "N08020", null, 20],
  ["special-stainless", "Alloy 28", "alloy-28", "28", "N08028", null, 30],
  ["special-stainless", "Alloy 31", "alloy-31", "31", "N08031", null, 40],
  ["special-stainless", "Alloy 59", "alloy-59", "59", "N06059", null, 50],
  ["special-stainless", "Alloy 253MA", "alloy-253ma", "253MA", "S30815", OUTOKUMPU, 60],

  // Nickel strip, indexed by CELL FORMAT rather than by material type.
  //
  // The sister site nickelbusbar.com lists the same physical products under
  // "pure / plated / custom". Splitting them by the cell they fit gives a
  // genuinely different set of pages answering a different question, instead of
  // six near-duplicates competing with that site. See src/lib/specs.ts.
  ["busbars", "Nickel Strip for 18650 Cells", "nickel-strip-18650", null, "N02200", null, 10],
  ["busbars", "Nickel Strip for 21700 Cells", "nickel-strip-21700", null, "N02200", null, 20],
  ["busbars", "Nickel Strip for 26650 Cells", "nickel-strip-26650", null, "N02200", null, 30],
  ["busbars", "Nickel Strip for 32650 Cells", "nickel-strip-32650", null, "N02200", null, 40],
  ["busbars", "Nickel Strip for 32700 Cells", "nickel-strip-32700", null, "N02200", null, 50],
  ["busbars", "Plain Nickel Strip", "plain-nickel-strip", null, "N02200", null, 60],

  ["busbars", "Nickel Busbar", "nickel-busbar", null, null, null, 70],
  ["busbars", "Copper Busbar", "copper-busbar", null, null, null, 80],
  ["busbars", "Aluminium Busbar", "aluminium-busbar", null, null, null, 90],
  ["busbars", "Nickel Plated Copper Busbar", "nickel-plated-copper-busbar", null, null, null, 100],
  ["busbars", "Nickel Plated Steel Busbar", "nickel-plated-steel-busbar", null, null, null, 110],
  ["busbars", "Nickel-Copper Sandwich Busbar", "nickel-copper-sandwich-busbar", null, null, null, 120],

  // Metal powder for additive manufacturing. UNS numbers are the ones printed on
  // the company datasheets (see powder-datasheets.ts); where a datasheet gives
  // none (Inconel 939, the dental cobalt-chromes, tungsten, alumina, AlSi10Mg,
  // MS1) the column is null rather than a near-match. Each grade is specified by
  // its own ASTM F-series standard, which lives in specs.ts.
  ["metal-powder", "SS 316L Metal Powder", "powder-ss316l", "316L", "S31603", null, 10],
  ["metal-powder", "17-4PH Stainless Steel Powder", "powder-17-4ph", "17-4PH", "S17400", null, 20],
  ["metal-powder", "15-5PH Stainless Steel Powder", "powder-15-5ph", "15-5PH", "S15500", null, 30],
  ["metal-powder", "H13 Tool Steel Powder", "powder-h13", "H13", "T20813", null, 40],
  ["metal-powder", "MS1 Maraging Steel Powder", "powder-ms1", "MS1", null, null, 50],
  ["metal-powder", "Inconel 718 Metal Powder", "powder-inconel-718", "718", "N07718", "Special Metals Corporation", 60],
  ["metal-powder", "Inconel 625 Metal Powder", "powder-inconel-625", "625", "N06625", "Special Metals Corporation", 70],
  ["metal-powder", "Inconel 939 Metal Powder", "powder-inconel-939", "939", null, "Special Metals Corporation", 80],
  ["metal-powder", "Ti-6Al-4V Grade 5 Metal Powder", "powder-ti64", "Grade 5", "R56400", null, 90],
  ["metal-powder", "Ti-6Al-4V Grade 23 ELI Metal Powder", "powder-ti64-eli", "Grade 23 ELI", "R56401, R56407", null, 100],
  ["metal-powder", "CP Titanium Grade 1 and 2 Powder", "powder-cpti-gr2", "Grade 1 / Grade 2", "R50250 / R50400", null, 110],
  ["metal-powder", "CoCrMo Metal Powder", "powder-cocrmo", "CoCrMo (F75)", "R30075", null, 120],
  ["metal-powder", "CoCrWMo Dental Alloy Powder", "powder-cocrwmo", "CoCrWMo", null, null, 130],
  ["metal-powder", "CoCrW Dental Alloy Powder", "powder-cocrw", "CoCrW", null, null, 140],
  ["metal-powder", "AlSi10Mg Metal Powder", "powder-alsi10mg", "AlSi10Mg", null, null, 150],
  ["metal-powder", "Aluminium 7075 Powder", "powder-al-7075", "7075", "A97075", null, 160],
  ["metal-powder", "Aluminium 99.5 Powder", "powder-al-995", "99.5", "A91050", null, 170],
  ["metal-powder", "Tungsten Powder", "powder-tungsten", "W", null, null, 180],
  ["metal-powder", "Aluminium Oxide Nanopowder", "powder-al2o3-nano", "Al2O3", null, null, 190],
];

export const PRODUCTS: ProductSeed[] = ROWS.map(
  ([categorySlug, name, slug, grade, uns, trademarkOwner, sortOrder]) => ({
    categorySlug, name, slug, grade, uns, trademarkOwner, sortOrder,
  }),
);

export const INDUSTRIES: IndustrySeed[] = [
  { slug: "aerospace", name: "Aerospace", sortOrder: 10,
    summary: "Titanium, nickel super alloys and precipitation-hardening stainless for airframe, engine and fastener applications." },
  { slug: "oil-and-gas", name: "Oil & Gas", sortOrder: 20,
    summary: "Duplex, super duplex, 6Mo and nickel alloys for downhole, offshore and sour-service conditions." },
  { slug: "chemical", name: "Chemical", sortOrder: 30,
    summary: "Corrosion-resistant alloys for reactors, heat exchangers and piping in acid and chloride service." },
  { slug: "pharmaceutical", name: "Pharmaceutical", sortOrder: 40,
    summary: "Hygienic-grade stainless steel and nickel alloys for process vessels, piping and clean-in-place systems." },
  { slug: "medical", name: "Medical & Implants", sortOrder: 45,
    summary: "Ti-6Al-4V ELI, commercially pure titanium and cobalt-chrome for orthopaedic and dental implants, in bar, sheet and plate or as spherical powder for 3D printing." },
  { slug: "automobile", name: "Automobile", sortOrder: 50,
    summary: "Stainless steel, nickel strip and precision components for vehicle systems and battery assemblies." },
  { slug: "ev-battery", name: "Lithium-Ion & EV Battery", sortOrder: 60,
    summary: "Nickel strip, busbars and clad conductors for lithium-ion battery manufacturers: cell interconnection in EV, solar and energy storage packs." },
  { slug: "construction", name: "Construction", sortOrder: 70,
    summary: "Structural and architectural stainless steel for building, infrastructure and cladding applications." },
  { slug: "electrical", name: "Electrical", sortOrder: 80,
    summary: "Pure nickel, copper and plated conductors for electrical connection, contact and current-carrying components." },
];
