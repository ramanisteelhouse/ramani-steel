/**
 * Stock size ranges and applications, per grade.
 *
 * SOURCE OF THE SIZES: `Sample_Product_File (24) (1).csv` on the company share —
 * Ramani Steel House's own product file, 235 rows. The ranges below are the actual
 * minimum and maximum of the dimensions recorded there for each grade and form,
 * aggregated by `scripts/parse-stock.mjs`. Nothing is rounded up, extrapolated or
 * invented.
 *
 * ⚠️ These are sizes the company has held and listed — NOT a live stock position.
 * Every table is labelled that way on the page, and every product page tells the
 * buyer to confirm current availability. Do not relabel these as "in stock".
 *
 * SOURCE OF THE APPLICATIONS: standard, independently verifiable material
 * behaviour for each grade — the properties that determine where a grade is
 * specified. These describe the material, not any claim about Ramani Steel House's
 * own project history. No customer or project is named.
 *
 * STANDARDS: cited only where they appear in the source data (B265, F136) or are
 * the unambiguous standard for that product form (B348 for bar). Where a form's
 * standard is not established for this company, it is omitted rather than assumed.
 */

import { powderSheet } from "@/lib/powder-datasheets";
import { STRIP_COPY } from "@/lib/strip-data";

export type SizeRow = {
  form: string;
  thicknessMm: string | null;
  /** Diameter instead of thickness, for bar. */
  diameterMm?: string | null;
  widthMm: string | null;
  lengthMm: string | null;
};

export type GradeSpec = {
  /** Common name used in search, e.g. "Ti-6Al-4V". */
  alsoKnownAs?: string;
  /**
   * Product form for the page title, e.g. "Sheet" in "Titanium Grade 2 Sheet
   * Supplier in India".
   *
   * Omit to derive it from the first size row. Set explicitly to `null` where
   * that derivation would be wrong — which it is whenever `sizes[].form` is not
   * a product form. Powder rows put the AM *process* in that column, which
   * produced "SS 316L Metal Powder Binder jetting, fine MIM Supplier in India";
   * strip rows produce "Nickel Strip ... Strip". Both are suppressed.
   */
  seoForm?: string | null;
  /** Short factual description of what distinguishes the grade. */
  character: string;
  standards: string[];
  sizes: SizeRow[];
  applications: { sector: string; detail: string }[];
  /** Real questions buyers ask, answered from verifiable material facts. */
  faqs?: { question: string; answer: string }[];
};

export const GRADE_SPECS: Record<string, GradeSpec> = {
  "titanium-grade-1": {
    character:
      "The softest and most ductile of the commercially pure titanium grades. Lowest strength of the CP grades, but the best formability, which is why it is chosen where material has to be deep drawn or tightly bent rather than loaded hard.",
    standards: ["ASTM B265", "ASME SB265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.0 – 5.0", widthMm: "690 – 1500", lengthMm: "795 – 6000" },
      { form: "Plate", thicknessMm: "1.0 – 4.0", widthMm: "1250 – 2010", lengthMm: "2500 – 6005" },
      { form: "Cold rolled", thicknessMm: "0.5", widthMm: "255 – 1380", lengthMm: "740 – 2750" },
      { form: "Hot rolled", thicknessMm: "5.0", widthMm: "1220", lengthMm: "2440" },
    ],
    applications: [
      { sector: "Chemical processing", detail: "Tank linings, vessel cladding and ducting where corrosion resistance matters more than strength." },
      { sector: "Marine", detail: "Components in seawater service, where titanium is effectively immune to chloride pitting." },
      { sector: "Medical", detail: "Non-load-bearing surgical and dental components." },
      { sector: "Architecture", detail: "Cladding and roofing panels, chosen for formability and a stable finish." },
    ],
    faqs: [
      {
        question: "What is the difference between Titanium Grade 1 and Grade 2?",
        answer:
          "Both are commercially pure. Grade 1 has the lowest oxygen and iron content, giving it the lowest strength and the highest ductility of the CP grades. Grade 2 carries slightly more oxygen and iron, giving higher strength while remaining readily formable. Grade 2 is the more common choice for general chemical and marine service; Grade 1 is chosen when the part has to be severely formed.",
      },
    ],
  },

  "titanium-grade-2": {
    character:
      "The workhorse commercially pure grade, and the one most often specified for chemical and marine service. It balances useful strength with good weldability and formability, and it is the CP grade most widely available in plate.",
    standards: ["ASTM B265", "ASME SB265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.0 – 12.0", widthMm: "1000 – 2000", lengthMm: "2000 – 6000" },
      { form: "Plate", thicknessMm: "1.0 – 10.0", widthMm: "1250 – 1500", lengthMm: "2500 – 6000" },
      { form: "Sheet (2B finish)", thicknessMm: "0.5 – 2.0", widthMm: "340 – 1070", lengthMm: "600 – 2000" },
      { form: "Cold rolled", thicknessMm: "2.0", widthMm: "1220", lengthMm: "2438" },
      { form: "Coil", thicknessMm: "0.1 – 0.2", widthMm: "240", lengthMm: null },
    ],
    applications: [
      { sector: "Chemical processing", detail: "Heat exchangers, reactor vessels, columns and piping in chloride and oxidising acid service." },
      { sector: "Desalination", detail: "Plate and tubular heat exchangers, where seawater would rapidly attack stainless." },
      { sector: "Power generation", detail: "Condenser tube sheets and water-box plate on coastal and estuarine plant." },
      { sector: "Oil & gas", detail: "Heat exchangers and piping in offshore process duty." },
    ],
    faqs: [
      {
        question: "Which ASTM standard applies to Titanium Grade 2 plate and sheet?",
        answer:
          "ASTM B265 covers titanium and titanium alloy strip, sheet and plate, with ASME SB265 as the equivalent for pressure-vessel work. Bar and billet fall under ASTM B348 instead. Tell us which you are buying to and we will confirm what we can supply against it before you order.",
      },
      {
        question: "Can Titanium Grade 2 be welded?",
        answer:
          "Yes. Grade 2 is readily fusion welded, but titanium picks up oxygen, nitrogen and hydrogen rapidly at welding temperature, so the weld and the heat-affected zone must be shielded with inert gas on both sides. Contamination shows as a coloured oxide and embrittles the joint.",
      },
    ],
  },

  "titanium-grade-4": {
    character:
      "The highest-strength commercially pure grade, carrying the most oxygen of the CP series. It is specified where CP corrosion behaviour is wanted but Grade 2 is not strong enough, at the cost of reduced formability.",
    standards: ["ASTM B265"],
    sizes: [
      { form: "Sheet", thicknessMm: "1.2", widthMm: "915", lengthMm: "2440" },
      { form: "Coil", thicknessMm: "0.13", widthMm: "305", lengthMm: null },
    ],
    applications: [
      { sector: "Medical", detail: "Surgical implants and instruments where higher strength is needed without moving to an alloy." },
      { sector: "Aerospace", detail: "Airframe components and fittings in the commercially pure range." },
      { sector: "Chemical processing", detail: "Higher-pressure equipment in the same corrosive service as Grade 2." },
    ],
  },

  "titanium-grade-5": {
    alsoKnownAs: "Ti-6Al-4V",
    character:
      "The most widely used titanium alloy in the world, accounting for the majority of all titanium consumed. Aluminium and vanadium raise strength far above the commercially pure grades while keeping titanium's density advantage, and it responds to solution treatment and ageing.",
    standards: ["ASTM B265", "ASTM B348", "ASTM F136"],
    sizes: [
      { form: "Sheet", thicknessMm: "0.28 – 3.3", widthMm: "178 – 1560", lengthMm: "710 – 4000" },
      { form: "Plate", thicknessMm: "4.0 – 100.0", widthMm: "300 – 1683", lengthMm: "120 – 3171" },
    ],
    applications: [
      { sector: "Aerospace", detail: "Airframe structures, engine components, fasteners and landing-gear parts, where strength-to-weight decides the design." },
      { sector: "Medical", detail: "Orthopaedic implants and prostheses. Implant use is normally specified as Grade 23 (ELI) rather than standard Grade 5." },
      { sector: "Oil & gas", detail: "Downhole tooling, drill components and subsea hardware." },
      { sector: "Motorsport & performance", detail: "Connecting rods, valves, fasteners and exhaust components." },
    ],
    faqs: [
      {
        question: "What is the difference between Titanium Grade 5 and Grade 23?",
        answer:
          "They share the same Ti-6Al-4V composition, but Grade 23 is the Extra Low Interstitial version: oxygen, nitrogen, carbon and iron are held to tighter limits. That reduces strength slightly and improves fracture toughness and ductility, which is why Grade 23 is the grade specified for surgical implants under ASTM F136, and Grade 5 is the general engineering and aerospace choice.",
      },
      {
        question: "What thickness of Titanium Grade 5 plate is available?",
        answer:
          "Our product file records Grade 5 in sheet from 0.28 mm and in plate up to 100 mm thick. Availability changes constantly, so send the thickness, width and length you need and we will confirm what is actually in stock against your requirement.",
      },
      {
        question: "Is Titanium Grade 5 magnetic?",
        answer:
          "No. Ti-6Al-4V is not ferromagnetic, which is one reason it is used in medical imaging environments and in equipment where magnetic signature matters.",
      },
    ],
  },

  "titanium-grade-23": {
    alsoKnownAs: "Ti-6Al-4V ELI",
    character:
      "The Extra Low Interstitial version of Ti-6Al-4V. Tighter limits on oxygen, nitrogen, carbon and iron trade a little strength for markedly better fracture toughness and ductility, including at cryogenic temperature.",
    standards: ["ASTM B265", "ASTM F136"],
    sizes: [
      { form: "Plate", thicknessMm: "4.0 – 5.0", widthMm: "260 – 1250", lengthMm: "1475 – 3010" },
    ],
    applications: [
      { sector: "Medical", detail: "The implant grade. Specified under ASTM F136 for orthopaedic implants, bone screws and joint replacements." },
      { sector: "Aerospace", detail: "Damage-tolerant structures where fracture toughness governs rather than peak strength." },
      { sector: "Cryogenic", detail: "Components holding ductility at very low service temperatures." },
    ],
  },

  // Grades 3, 7, 9 and 12 have no rows in the company product file, so they carry
  // no size table. Their pages still get the ASTM specification tables from
  // src/lib/material-standards.ts, which describe the grade, not the stock.

  "titanium-grade-3": {
    character:
      "The intermediate commercially pure grade, between Grade 2 and Grade 4 in both oxygen content and strength. Chosen where a CP grade is wanted for its corrosion behaviour but Grade 2 is not strong enough for the design pressure.",
    standards: ["ASTM B265", "ASTM B348"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Pressure vessels and heat exchangers that need more strength than Grade 2 without moving to an alloy." },
      { sector: "Marine", detail: "Seawater-exposed components where CP titanium's chloride resistance is the reason for the choice." },
      { sector: "Aerospace", detail: "Non-structural airframe and ducting components." },
    ],
  },

  "titanium-grade-7": {
    alsoKnownAs: "Ti-0.15Pd",
    character:
      "Commercially pure titanium with a small palladium addition. The palladium changes the grade's behaviour in reducing acids, where unalloyed titanium can lose its protective oxide, and markedly improves resistance to crevice corrosion at elevated temperature. Mechanically it matches Grade 2.",
    standards: ["ASTM B265", "ASTM B348"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Equipment handling hot, dilute reducing acids such as hydrochloric and sulphuric, where Grade 2 would corrode." },
      { sector: "Chlor-alkali", detail: "Components in wet chlorine and brine service." },
      { sector: "Heat exchangers", detail: "Tube sheets and plates in hot chloride brines prone to crevice attack." },
    ],
    faqs: [
      {
        question: "What is the difference between Titanium Grade 7 and Grade 2?",
        answer:
          "Grade 7 is Grade 2 with 0.12–0.25% palladium added. Strength, ductility and fabrication are effectively the same. The difference is corrosion: palladium lets the protective oxide survive in reducing acids and resists crevice corrosion in hot chlorides, conditions where Grade 2 can fail. Grade 7 costs more, so it is specified only where that environment exists.",
      },
      {
        question: "Is there a lower-cost alternative to Titanium Grade 7?",
        answer:
          "Grade 12, alloyed with molybdenum and nickel instead of palladium, gives much of the same crevice-corrosion improvement in hot brines at lower cost. It does not match Grade 7 in strongly reducing acids. The right choice depends on the exact medium, temperature and concentration, so send us the service conditions.",
      },
    ],
  },

  "titanium-grade-9": {
    alsoKnownAs: "Ti-3Al-2.5V",
    character:
      "A lean alpha-beta alloy with roughly half the alloy content of Grade 5. It is considerably stronger than the commercially pure grades while remaining cold-formable, which makes it a common choice where parts are cold formed or drawn.",
    standards: ["ASTM B265", "ASTM B348"],
    sizes: [],
    applications: [
      { sector: "Aerospace", detail: "Cold-formed aerospace components, where cold formability and strength-to-weight both matter." },
      { sector: "Sports equipment", detail: "Bicycle frames and golf shafts, where light weight and fatigue strength matter." },
      { sector: "Medical", detail: "Instruments and components that need more strength than CP grades." },
    ],
  },

  "titanium-grade-12": {
    alsoKnownAs: "Ti-0.3Mo-0.8Ni",
    character:
      "A near-alpha grade alloyed with small amounts of molybdenum and nickel. It is stronger than Grade 2 and resists crevice corrosion in hot brines far better, which makes it a common lower-cost alternative to palladium-bearing Grade 7.",
    standards: ["ASTM B265", "ASTM B348"],
    sizes: [],
    applications: [
      { sector: "Heat exchangers", detail: "Plates in hot brine and chloride service prone to crevice attack." },
      { sector: "Chemical processing", detail: "Vessels and piping at temperatures where Grade 2 would suffer crevice corrosion." },
      { sector: "Marine & offshore", detail: "Hot seawater and brine systems." },
    ],
  },

  // ---------------------------------------------------------------------------
  // Nickel alloys
  //
  // No rows in the company product file, so no size tables. The ASTM tables for
  // these grades come from src/lib/material-standards.ts. Selection points in the
  // FAQs are the ones already researched and fact-checked for the company's own
  // grade comparison content (Nickel 200 vs 201, Inconel 625 vs Hastelloy C276,
  // Hastelloy C276 vs C22, Monel myths, Incoloy 825 buying mistakes).
  // ---------------------------------------------------------------------------

  "nickel-200": {
    character:
      "Commercially pure wrought nickel, at least 99% nickel. It resists caustic alkalis exceptionally well and keeps useful electrical and thermal conductivity, which is why it is specified for caustic handling, food processing and electrical components.",
    standards: ["ASTM B162", "ASTM B160"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Caustic soda and caustic potash handling at temperatures below about 315 °C." },
      { sector: "Food processing", detail: "Equipment where product purity and resistance to alkaline cleaning matter." },
      { sector: "Electrical & electronics", detail: "Leads, contacts and battery components." },
    ],
    faqs: [
      {
        question: "What is the difference between Nickel 200 and Nickel 201?",
        answer:
          "Carbon. Nickel 200 allows up to 0.15%, Nickel 201 only 0.02%. Above about 315 °C (600 °F), carbon in Nickel 200 comes out of solution as graphite at the grain boundaries and embrittles the metal. Nickel 200 is the choice for ambient and moderate-temperature service; Nickel 201 is specified where the material runs hotter, such as caustic evaporators.",
      },
    ],
  },

  "nickel-201": {
    character:
      "The low-carbon version of commercially pure nickel. Holding carbon to 0.02% stops graphite forming at the grain boundaries at elevated temperature, so Nickel 201 keeps its ductility in service above about 315 °C where Nickel 200 would embrittle.",
    standards: ["ASTM B162", "ASTM B160"],
    sizes: [],
    applications: [
      { sector: "Chlor-alkali", detail: "Caustic evaporators and concentrators running above 315 °C." },
      { sector: "Chemical processing", detail: "Hot caustic handling equipment where Nickel 200 would graphitise." },
      { sector: "Battery & electrical", detail: "Interconnects and components where a low-carbon pure nickel is specified." },
    ],
    faqs: [
      {
        question: "Can Nickel 201 be used where Nickel 200 is specified?",
        answer:
          "Chemically, generally yes. It is the same material with less carbon. Mechanically it is slightly softer: its annealed minimum yield strength is lower, as the table on this page shows. Where the design depends on Nickel 200's strength at ambient temperature, check that margin before substituting.",
      },
    ],
  },

  "monel-k500": {
    character:
      "A nickel-copper alloy with aluminium and titanium added so that it can be precipitation hardened. It keeps the seawater corrosion resistance of Monel 400 while reaching roughly three times its yield strength once age hardened.",
    standards: ["ASTM B865"],
    sizes: [],
    applications: [
      { sector: "Marine", detail: "Pump and propeller shafts, impellers and fasteners in seawater." },
      { sector: "Oil & gas", detail: "Oil-well tools, drill collars and valve components needing strength with corrosion resistance." },
      { sector: "General engineering", detail: "Springs and highly loaded fasteners." },
    ],
    faqs: [
      {
        question: "Are Monel 400 and Monel K-500 interchangeable?",
        answer:
          "No. Their corrosion behaviour is similar, but K-500 is age hardened to around three times the yield strength of Monel 400. Substituting 400 for K-500 in a loaded shaft or fastener can under-design the part; substituting K-500 for 400 can make forming and machining much harder. Specify the grade and the heat-treated condition.",
      },
      {
        question: "Is Monel K-500 non-magnetic?",
        answer:
          "Its magnetic permeability is very low, but it is not guaranteed non-magnetic in every condition. Age-hardened K-500 can show slight magnetism. If your application depends on a maximum permeability, state it on the enquiry so it can be confirmed.",
      },
      {
        question: "Does 'non-sparking' mean a Monel component is explosion-proof?",
        answer:
          "No. Nickel-copper alloys are used for non-sparking tools, but a non-sparking material does not make equipment explosion-proof. The hazardous-area assessment still governs what can be used.",
      },
    ],
  },

  "inconel-600": {
    character:
      "A nickel-chromium-iron alloy that combines resistance to high-temperature oxidation with resistance to chloride stress corrosion cracking and to caustic. It is not age hardenable; strength comes from cold work.",
    standards: ["ASTM B168", "ASTM B166"],
    sizes: [],
    applications: [
      { sector: "Heat treatment", detail: "Furnace fixtures, retorts and muffles." },
      { sector: "Chemical processing", detail: "Equipment exposed to caustic and chloride-bearing environments." },
      { sector: "Electrical heating", detail: "Heating-element and thermocouple sheaths." },
    ],
    faqs: [
      {
        question: "What is the difference between Inconel 600 and Inconel 601?",
        answer:
          "601 carries more chromium and adds aluminium, which forms a more adherent oxide and gives better resistance to oxidation and scaling under cyclic heating. 600 has a higher nickel content and is the more usual choice where caustic or chloride stress corrosion cracking is the concern rather than high-temperature scaling.",
      },
    ],
  },

  "inconel-601": {
    character:
      "A nickel-chromium-iron alloy with an aluminium addition. The aluminium helps form a tightly adherent oxide that resists spalling under repeated heating and cooling, which is why it is chosen for high-temperature furnace hardware.",
    standards: ["ASTM B168", "ASTM B166"],
    sizes: [],
    applications: [
      { sector: "Heat treatment", detail: "Radiant tubes, muffles, baskets and trays." },
      { sector: "Industrial furnaces", detail: "Burner and combustion components under cyclic heating." },
      { sector: "Petrochemical", detail: "High-temperature process equipment exposed to oxidising atmospheres." },
    ],
  },

  "inconel-625": {
    character:
      "A nickel-chromium-molybdenum alloy strengthened by niobium without any age-hardening treatment. It resists pitting, crevice corrosion and seawater exceptionally well and is readily welded, which makes it one of the most widely specified corrosion-resistant nickel alloys.",
    standards: ["ASTM B443", "ASTM B446"],
    sizes: [],
    applications: [
      { sector: "Marine & offshore", detail: "Seawater-exposed components and corrosion-resistant weld overlay." },
      { sector: "Oil & gas", detail: "Sour-service components and cladding." },
      { sector: "Chemical processing", detail: "Heat exchangers and equipment in chloride and mixed-acid service." },
      { sector: "Aerospace", detail: "Exhaust systems and ducting where corrosion and heat both apply." },
    ],
    faqs: [
      {
        question: "Should I choose Inconel 625 or Hastelloy C276?",
        answer:
          "It depends on what governs the design. 625 is the stronger alloy and holds up well at temperature. Its minimum tensile strength is higher, as the tables show. C276 has the broader resistance to reducing acids. Where strength and heat decide, 625 is usually right; where the environment is an aggressive reducing or mixed acid, C276 usually is. Send us the medium, temperature and concentration.",
      },
      {
        question: "Can Inconel 625 be welded?",
        answer:
          "Yes, readily. The matching filler metal is ERNiCrMo-3, which is itself widely used to weld and overlay other corrosion-resistant alloys.",
      },
    ],
  },

  "inconel-718": {
    character:
      "A precipitation-hardening nickel-chromium alloy strengthened by niobium and molybdenum. It reaches very high strength after ageing and keeps it at elevated temperature, and its slow hardening response lets it be welded without the strain-age cracking that affects other age-hardenable alloys.",
    standards: ["ASTM B670", "ASTM B637"],
    sizes: [],
    applications: [
      { sector: "Aerospace", detail: "Gas turbine discs, shafts, casings and high-strength fasteners." },
      { sector: "Oil & gas", detail: "Downhole tools, wellhead and valve components." },
      { sector: "Power generation", detail: "Turbine components under high stress at temperature." },
    ],
    faqs: [
      {
        question: "Why does Inconel 718 come in different conditions?",
        answer:
          "Its strength is developed by solution treatment followed by ageing. Material is often bought solution treated so it can be machined, then aged after machining. The minimum properties on this page are for the solution treated and precipitation hardened condition; state the condition you need on your enquiry.",
      },
    ],
  },

  "inconel-x750": {
    character:
      "An age-hardenable nickel-chromium alloy with titanium and aluminium additions. It combines high strength with good resistance to relaxation at elevated temperature, which is why it is used for springs and bolting that must keep their load when hot.",
    standards: ["ASTM B637"],
    sizes: [],
    applications: [
      { sector: "Aerospace & power", detail: "Gas turbine components and high-temperature bolting." },
      { sector: "Springs & fasteners", detail: "Springs and fasteners that must resist relaxation at temperature." },
      { sector: "Tooling", detail: "Forming and extrusion tooling under heat." },
    ],
  },

  "incoloy-800": {
    character:
      "An iron-nickel-chromium alloy with a stable austenitic structure at high temperature. It resists oxidation and carburisation, and it is the base grade of a family whose 800H and 800HT variants tighten carbon and grain size for creep service.",
    standards: ["ASTM B409", "ASTM B408"],
    sizes: [],
    applications: [
      { sector: "Heat exchangers", detail: "Process heat exchangers at elevated temperature." },
      { sector: "Petrochemical", detail: "Furnace components exposed to oxidising and carburising atmospheres." },
      { sector: "Heat treatment", detail: "Fixtures and equipment for heat-treating plant." },
    ],
  },

  "incoloy-800h": {
    character:
      "Incoloy 800 with carbon held to 0.05–0.10% and a controlled coarse grain size. Those two controls give it much better creep and rupture strength than standard 800, which is why it is specified for load-bearing service at high temperature.",
    standards: ["ASTM B409", "ASTM B408"],
    sizes: [],
    applications: [
      { sector: "Petrochemical", detail: "Reformer pigtails, headers and furnace tubing under creep conditions." },
      { sector: "Power generation", detail: "Superheater and high-temperature pressure components." },
      { sector: "Heat treatment", detail: "Load-bearing furnace hardware." },
    ],
    faqs: [
      {
        question: "What is the difference between Incoloy 800, 800H and 800HT?",
        answer:
          "Same base chemistry, different controls. 800 is the general grade. 800H restricts carbon to 0.05–0.10% and requires a coarse grain size for creep strength. 800HT restricts carbon further and adds a combined aluminium plus titanium range, giving the highest creep-rupture strength of the three. For long-term load at high temperature, specify 800H or 800HT rather than 800.",
      },
    ],
  },

  "incoloy-800ht": {
    character:
      "The most tightly controlled member of the 800 family: carbon of 0.06–0.10% and a combined aluminium plus titanium content of 0.85–1.20%, on top of the coarse grain size of 800H. It is chosen for the highest creep-rupture strength the family offers.",
    standards: ["ASTM B409", "ASTM B408"],
    sizes: [],
    applications: [
      { sector: "Petrochemical", detail: "Ethylene and reformer furnace components under sustained high-temperature load." },
      { sector: "Industrial heating", detail: "Heat-treatment furnace components under creep." },
    ],
  },

  "incoloy-825": {
    character:
      "A nickel-iron-chromium alloy with molybdenum and copper, stabilised with titanium. The combination resists sulphuric and phosphoric acids, chloride stress corrosion cracking and pitting, and the titanium protects against intergranular attack after welding.",
    standards: ["ASTM B424", "ASTM B425"],
    sizes: [],
    applications: [
      { sector: "Oil & gas", detail: "Sour gas production tubing and downhole components." },
      { sector: "Chemical processing", detail: "Sulphuric and phosphoric acid equipment and pickling plant." },
      { sector: "Pollution control", detail: "Flue gas desulphurisation equipment." },
    ],
    faqs: [
      {
        question: "Is Incoloy 825 suitable for sour service?",
        answer:
          "It is listed as a corrosion-resistant alloy in NACE MR0175 / ISO 15156 for H₂S-containing environments, but only within environmental limits: H₂S partial pressure, temperature, chloride content and pH all decide acceptability. Listing is not blanket approval. Send us the service conditions and the standard you are qualifying to.",
      },
      {
        question: "Which ASTM standard applies to each form of Incoloy 825?",
        answer:
          "ASTM B424 covers plate, sheet and strip; B425 rod and bar; B423 seamless pipe and tube; and B704 welded tube. Ordering against the wrong form standard is a common procurement mistake, so name the standard on your enquiry.",
      },
    ],
  },

  "hastelloy-c276": {
    character:
      "A nickel-molybdenum-chromium alloy with tungsten, and one of the most versatile corrosion-resistant alloys available. Its very low carbon and silicon limits minimise grain-boundary precipitation during welding, so it can be used in the as-welded condition.",
    standards: ["ASTM B575", "ASTM B574"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Reactors and heat exchangers in reducing and mixed acids." },
      { sector: "Pollution control", detail: "Flue gas desulphurisation scrubbers." },
      { sector: "Pulp & paper", detail: "Bleach plant equipment." },
      { sector: "Pharmaceutical", detail: "Process equipment handling aggressive chemistries." },
    ],
    faqs: [
      {
        question: "Should I choose Hastelloy C276 or C22?",
        answer:
          "C22 carries more chromium, giving better resistance in oxidising media and to localised corrosion in oxidising chlorides. C276 carries more molybdenum, giving better resistance in reducing acids. The choice turns on whether the process is oxidising or reducing. Many are mixed, so send us the full chemistry.",
      },
      {
        question: "Can Hastelloy C276 be used as-welded?",
        answer:
          "Yes. Its low carbon and silicon limits keep carbide precipitation in the heat-affected zone low enough for most services without post-weld heat treatment. The matching filler metal is ERNiCrMo-4.",
      },
    ],
  },

  "hastelloy-c22": {
    character:
      "A nickel-chromium-molybdenum alloy with tungsten, balanced toward chromium. It handles both oxidising and reducing conditions well and is particularly resistant to pitting and crevice corrosion in oxidising chloride environments.",
    standards: ["ASTM B575", "ASTM B574"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Equipment in mixed oxidising and reducing process streams." },
      { sector: "Pharmaceutical", detail: "Reactors and vessels exposed to aggressive and variable chemistries." },
      { sector: "Pollution control", detail: "Scrubbers and waste treatment in oxidising chlorides." },
    ],
  },

  "hastelloy-x": {
    character:
      "A nickel-chromium-iron-molybdenum alloy designed for strength and oxidation resistance at high temperature, while remaining readily formable and weldable.",
    standards: ["ASTM B435", "ASTM B572"],
    sizes: [],
    applications: [
      { sector: "Aerospace & power", detail: "Gas turbine combustors, transition ducts and afterburner parts." },
      { sector: "Industrial furnaces", detail: "Furnace hardware in oxidising atmospheres." },
      { sector: "Petrochemical", detail: "High-temperature process components." },
    ],
  },

  // ---------------------------------------------------------------------------
  // Stainless and duplex
  //
  // No rows for these families in either company stock file, so no size tables.
  // Selection points follow the company's own researched comparisons: 304 vs 316
  // (molybdenum and chlorides), duplex vs 316L (PREN and yield strength), 309S vs
  // 310S (cyclic vs continuous heat), 321H vs 347H (knife-line attack) and 17-4PH
  // vs 15-5PH (melt practice). Prices from that research are never published.
  // ---------------------------------------------------------------------------

  "stainless-steel-303": {
    character:
      "The free-machining version of 18/8 stainless. A deliberate sulphur addition breaks chips cleanly in high-speed machining, at the cost of some corrosion resistance and weldability compared with 304.",
    standards: ["ASTM A582"],
    sizes: [],
    applications: [
      { sector: "Precision machining", detail: "Screw-machine parts, fittings, bushings and shafts produced at volume." },
      { sector: "Fasteners", detail: "Nuts, bolts and threaded components that are machined rather than welded." },
      { sector: "Pumps & valves", detail: "Machined internals in mildly corrosive service." },
    ],
    faqs: [
      {
        question: "Can stainless steel 303 be welded?",
        answer:
          "It is generally not recommended. The sulphur that makes 303 easy to machine also makes it prone to hot cracking when welded, and it lowers corrosion resistance. For a part that must be welded, 304 or 304L is the usual choice.",
      },
    ],
  },

  "stainless-steel-304": {
    character:
      "The most widely used stainless steel, often called 18/8 after its chromium and nickel content. It combines good corrosion resistance in most everyday environments with excellent formability and weldability, and it is the default choice until chlorides or temperature say otherwise.",
    standards: ["ASTM A240", "ASTM A276"],
    sizes: [],
    applications: [
      { sector: "Food & beverage", detail: "Process equipment, tanks and surfaces that are cleaned frequently." },
      { sector: "Architecture", detail: "Interior and inland architectural and structural work." },
      { sector: "General fabrication", detail: "Enclosures, frames and equipment away from chloride exposure." },
    ],
    faqs: [
      {
        question: "Should I choose stainless steel 304 or 316?",
        answer:
          "Match the grade to the environment. 316 contains 2–3% molybdenum, which makes its passive film far more resistant to pitting and crevice corrosion by chlorides such as seawater, coastal air, de-icing salt and many cleaning chemicals. Where chlorides are present, 316 is usually worth its premium. Where they are not, 304 performs well and specifying 316 adds cost without benefit.",
      },
    ],
  },

  "stainless-steel-304l": {
    character:
      "The low-carbon version of 304. Holding carbon to 0.030% prevents chromium carbides forming at grain boundaries in the heat-affected zone when the steel is welded, so welded joints keep the corrosion resistance of the parent metal.",
    standards: ["ASTM A240", "ASTM A276"],
    sizes: [],
    applications: [
      { sector: "Welded process equipment", detail: "Vessels, tanks and piping that are welded and not heat treated afterwards." },
      { sector: "Food, dairy & brewing", detail: "Welded tanks and process lines." },
      { sector: "Chemical storage", detail: "Welded equipment in non-chloride chemical service." },
    ],
    faqs: [
      {
        question: "When is 304L specified instead of 304?",
        answer:
          "When the part is welded. Standard 304 can become sensitised in the heat-affected zone: chromium combines with carbon at the grain boundaries, leaving them open to intergranular corrosion. 304L's lower carbon prevents that. Its minimum strength is slightly lower, as the tables show.",
      },
    ],
  },

  "stainless-steel-304h": {
    character:
      "304 with carbon deliberately held to 0.04–0.10%. The higher carbon is what gives it better strength and creep resistance at elevated temperature, so the 'H' is a chemistry restriction for high-temperature service, not a heat-treated condition.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Power generation", detail: "Boiler and heat-exchanger tubing in elevated-temperature service." },
      { sector: "Petrochemical", detail: "Pressure-retaining piping and vessels running hot." },
      { sector: "Process heating", detail: "Components that need strength at temperature rather than weld-zone corrosion resistance." },
    ],
  },

  "stainless-steel-309s": {
    character:
      "A heat-resistant austenitic grade with more chromium and nickel than 304, giving useful oxidation resistance at elevated temperature. The low-carbon 'S' version is the one normally supplied for welded fabrication.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Heat treatment", detail: "Fixtures and baskets under repeated, moderate heating." },
      { sector: "Industrial furnaces", detail: "Furnace parts and ducting below the range where 310S is needed." },
      { sector: "Kilns", detail: "Components in cyclic thermal service." },
    ],
    faqs: [
      {
        question: "Should I choose 309S or 310S for high-temperature service?",
        answer:
          "310S carries more chromium and nickel and is the grade for continuous service at the highest temperatures, up to around 1150 °C in clean oxidising conditions. 309S is the lower-cost choice for moderate, cyclic duty below roughly 980 °C. Atmosphere changes both ratings: sulphur-bearing and low-oxygen atmospheres cut them. And where parts sag rather than scale, the limit is creep strength, not the temperature rating: that is where 253MA is often the better choice.",
      },
    ],
  },

  "stainless-steel-310": {
    character:
      "A high-chromium, high-nickel heat-resistant stainless with a higher carbon limit than 310S. The extra carbon raises strength at temperature; where the part is welded, the low-carbon 310S is normally preferred.",
    standards: [],
    sizes: [],
    applications: [
      { sector: "Industrial furnaces", detail: "Load-bearing high-temperature furnace components." },
      { sector: "Heat treatment", detail: "Radiant tubes and fixtures in continuous heat." },
      { sector: "Process heating", detail: "Burner and combustion hardware." },
    ],
  },

  "stainless-steel-310s": {
    character:
      "The low-carbon version of 310, with 24–26% chromium and 19–22% nickel. It is the austenitic stainless chosen for continuous service at very high temperature, where its high alloy content resists oxidation and scaling.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Industrial furnaces", detail: "Muffles, retorts and radiant tubes in continuous high-temperature service." },
      { sector: "Heat treatment", detail: "Furnace hardware in clean oxidising atmospheres." },
      { sector: "Petrochemical", detail: "High-temperature process components." },
    ],
  },

  "stainless-steel-316": {
    character:
      "The molybdenum-bearing austenitic stainless. Its 2–3% molybdenum strengthens the passive film against chlorides, which is why 316 is the standard step up from 304 for marine, coastal and chemical environments.",
    standards: ["ASTM A240", "ASTM A276"],
    sizes: [],
    applications: [
      { sector: "Marine", detail: "Deck hardware, fittings and components exposed to seawater and spray." },
      { sector: "Chemical & pharmaceutical", detail: "Process equipment handling chlorides and cleaning chemicals." },
      { sector: "Coastal architecture", detail: "Façades and fittings exposed to salt air." },
    ],
  },

  "stainless-steel-316l": {
    character:
      "The low-carbon version of 316, and the grade most often specified for welded equipment in chloride and hygienic service. It keeps 316's molybdenum and adds weld-zone corrosion resistance.",
    standards: ["ASTM A240", "ASTM A276"],
    sizes: [],
    applications: [
      { sector: "Pharmaceutical", detail: "Welded hygienic vessels and piping." },
      { sector: "Chemical processing", detail: "Welded equipment in chloride-bearing service." },
      { sector: "Marine", detail: "Welded fabrications exposed to seawater." },
    ],
    faqs: [
      {
        question: "Should I choose 316 or 316L?",
        answer:
          "For welded equipment, 316L. Its low carbon prevents sensitisation in the heat-affected zone, so the welds resist corrosion as well as the plate. Standard 316 is stronger, as the tables show, and is often chosen for parts that are not welded. Material is often dual-certified as 316/316L, meeting both, so check the mill certificate.",
      },
    ],
  },

  "stainless-steel-317l": {
    character:
      "A low-carbon austenitic stainless with 3–4% molybdenum, above 316L's 2–3%. The extra molybdenum gives better resistance to pitting and to acid attack where 316L is marginal.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Pollution control", detail: "Flue gas desulphurisation scrubber components." },
      { sector: "Pulp & paper", detail: "Bleach plant equipment." },
      { sector: "Chemical processing", detail: "Equipment in chloride and acid service beyond 316L's limits." },
    ],
  },

  "stainless-steel-321h": {
    character:
      "An austenitic stainless stabilised with titanium, which ties up carbon so chromium stays in solution through the sensitising range of roughly 425–870 °C. The 'H' holds carbon to 0.04–0.10% for elevated-temperature strength.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Refining & petrochemical", detail: "Elevated-temperature piping, furnace tubes and vessels." },
      { sector: "Expansion joints", detail: "Welded bellows and joints in hot service." },
      { sector: "Process heating", detail: "Welded components cycling through the sensitising range." },
    ],
    faqs: [
      {
        question: "Are 321H and 347H interchangeable?",
        answer:
          "Not for every duty. Both are stabilised against sensitisation, but titanium carbides in 321H are less thermally stable than the niobium carbides in 347H. After a later high-temperature exposure (post-weld heat treatment or long continuous service), 321H can suffer knife-line attack in a narrow band beside the weld. 347H resists this, which is why it is preferred for long continuous high-temperature duty such as superheater tubing. 321H remains the economical choice for general elevated-temperature piping and vessels.",
      },
    ],
  },

  "stainless-steel-347h": {
    character:
      "An austenitic stainless stabilised with niobium, with carbon held to 0.04–0.10% for high-temperature strength. Niobium carbides stay stable to higher temperatures than titanium carbides, which makes 347H the grade for long, continuous high-temperature service.",
    standards: ["ASTM A240"],
    sizes: [],
    applications: [
      { sector: "Power generation", detail: "Superheater and reheater tubing in long continuous service." },
      { sector: "Refining & petrochemical", detail: "Reactors and piping where knife-line attack must be avoided." },
      { sector: "Process heating", detail: "Welded equipment exposed to repeated high-temperature cycles." },
    ],
  },

  "duplex-2205": {
    character:
      "The workhorse duplex stainless: a roughly equal mix of austenite and ferrite. It resists chloride pitting far better than 316L and has well over twice its minimum yield strength, so sections can often be specified thinner.",
    standards: ["ASTM A240", "ASTM A790", "ASTM A182"],
    sizes: [],
    applications: [
      { sector: "Chemical processing", detail: "Process equipment and piping in moderate chloride service." },
      { sector: "Oil & gas", detail: "Process piping and vessels where 316L would pit." },
      { sector: "Pulp & paper", detail: "Digesters and bleach plant equipment." },
      { sector: "Structural", detail: "Bridges and load-bearing members needing strength with corrosion resistance." },
    ],
    faqs: [
      {
        question: "Why choose duplex 2205 instead of 316L?",
        answer:
          "Chloride resistance and strength. 2205's pitting resistance equivalent number is typically around 35, against roughly 25 for 316L, and its minimum yield strength is 450 MPa against 170 MPa (the tables on each page show both). It also resists chloride stress corrosion cracking far better. Where chlorides are low and loads are modest, 304L or 316L is cheaper and entirely adequate.",
      },
      {
        question: "How is pitting resistance compared between grades?",
        answer:
          "With the pitting resistance equivalent number, PREN = %Cr + 3.3 × %Mo + 16 × %N. It ranks resistance to chloride pitting and crevice corrosion: roughly 25 for 316L, around 35 for 2205 and above 40 for super duplex grades.",
      },
    ],
  },

  "super-duplex-32750": {
    character:
      "A super duplex stainless with higher chromium, molybdenum and nitrogen than 2205, for a pitting resistance equivalent number above 40. It is the grade for the harshest combinations of chloride, pressure and temperature.",
    standards: ["ASTM A240", "ASTM A790", "ASTM A182"],
    sizes: [],
    applications: [
      { sector: "Offshore & subsea", detail: "Seawater systems, subsea pipework and risers." },
      { sector: "Desalination", detail: "High-pressure seawater and brine components." },
      { sector: "Oil & gas", detail: "Downhole and high-pressure chloride service." },
    ],
    faqs: [
      {
        question: "What is the difference between super duplex S32750 and S32760?",
        answer:
          "Both are super duplex grades with a pitting resistance equivalent number above 40. S32760 adds controlled copper and tungsten, and its standard explicitly requires a minimum PREN of 40. In practice the choice is usually set by the project or code specification rather than by a large performance gap.",
      },
    ],
  },

  "super-duplex-32760": {
    character:
      "A super duplex stainless alloyed with copper and tungsten as well as high chromium, molybdenum and nitrogen. Its standard requires a pitting resistance equivalent number of at least 40, for seawater and aggressive chloride service.",
    standards: ["ASTM A240", "ASTM A790", "ASTM A182"],
    sizes: [],
    applications: [
      { sector: "Offshore", detail: "Firewater and seawater piping systems." },
      { sector: "Desalination", detail: "Pumps, valves and pipework in seawater and brine." },
      { sector: "Chemical processing", detail: "Equipment in severe chloride-bearing process streams." },
    ],
  },

  "17-4ph": {
    character:
      "A precipitation-hardening martensitic stainless steel with copper and niobium. It is supplied soft and aged to a range of strength levels, combining high strength with corrosion resistance better than most hardenable stainless steels.",
    standards: ["ASTM A564", "ASTM A693"],
    sizes: [],
    applications: [
      { sector: "Pumps & valves", detail: "Shafts, stems and wear parts." },
      { sector: "Fasteners", detail: "High-strength bolts and fasteners." },
      { sector: "General engineering", detail: "Moulds and mechanical parts loaded mainly along one direction." },
    ],
    faqs: [
      {
        question: "Are 17-4PH and 15-5PH interchangeable?",
        answer:
          "Not always. Their strength tables look almost identical, but conventionally melted 17-4PH can contain delta-ferrite stringers that reduce toughness across the grain, most noticeably in thicker bar and forgings. 15-5PH is double melted to minimise delta ferrite, so it holds its toughness through larger sections and in multi-directional loading. Choosing a softer ageing condition for 17-4PH does not close that gap, because it comes from melt practice rather than heat treatment.",
      },
      {
        question: "What do conditions such as H900 and H1150 mean?",
        answer:
          "They are ageing treatments, named after the ageing temperature in °F. H900 gives the highest strength and the lowest ductility; H1150 gives the lowest strength and the best toughness, with H1025, H1075 and H1100 in between. Strength depends so heavily on the condition that it must be stated on the order.",
      },
    ],
  },

  "15-5ph": {
    character:
      "A precipitation-hardening martensitic stainless steel from the same family as 17-4PH, conventionally produced by double melting to minimise delta ferrite. That gives it better toughness across the grain and more consistent properties through larger sections.",
    standards: ["ASTM A564"],
    sizes: [],
    applications: [
      { sector: "Aerospace", detail: "Fittings and highly stressed structural parts." },
      { sector: "Precision engineering", detail: "Shafts and components loaded in more than one direction." },
      { sector: "Valves", detail: "Valve components needing toughness through thick sections." },
    ],
  },

  "xm-19": {
    character:
      "A nitrogen-strengthened austenitic stainless with manganese, molybdenum, niobium and vanadium. It offers roughly twice the minimum yield strength of 316L together with corrosion resistance better than 316L in many environments.",
    standards: ["ASTM A240", "ASTM A276"],
    sizes: [],
    applications: [
      { sector: "Marine", detail: "Propeller and pump shafting, and marine hardware." },
      { sector: "Pumps & valves", detail: "Shafts, stems and fasteners needing strength with corrosion resistance." },
      { sector: "Chemical processing", detail: "Components in corrosive service under mechanical load." },
    ],
  },
};

/**
 * Busbars and battery strip.
 *
 * Standards are those recorded against these products in the company's own
 * busbar product database (ASTM B162 for pure nickel strip and sheet, B187 for
 * copper bar). Sizes come from `NICKEL CUSTOM SIZE AND DATA.xlsx`.
 */
Object.assign(GRADE_SPECS, {
  "nickel-busbar": {
    character:
      "Pure nickel interconnect for lithium-ion cells, punched to the centre distance of the pack layout. Nickel is used rather than copper at the cell tab because it spot welds cleanly to the can and resists the corrosion that would otherwise form at the joint.",
    standards: ["ASTM B162"],
    sizes: [
      { form: "Strip", thicknessMm: "0.15 – 0.20", widthMm: "25.5 – 187.5", lengthMm: "Cut to pack length" },
      { form: "Coil", thicknessMm: "0.15 – 0.20", widthMm: "27.3 – 76.5", lengthMm: "Continuous" },
    ],
    applications: [
      { sector: "EV battery packs", detail: "Cell-to-cell interconnection in 18650, 21700, 26650, 32650 and 32700 formats, in 2P, 3P and 4P configurations." },
      { sector: "Energy storage", detail: "Stationary storage modules where joint resistance over thousands of cycles decides pack life." },
      { sector: "Solar storage", detail: "Battery banks assembled from cylindrical cells." },
      { sector: "Power tools & e-mobility", detail: "Compact packs where the strip pattern has to carry current in a tight footprint." },
    ],
    faqs: [
      {
        question: "Which nickel strip thickness should I use?",
        answer:
          "Standard thicknesses run from 0.10 to 0.30 mm, and punched cell strip is most often 0.15 or 0.20 mm. Thicker strip carries more current and runs cooler, but needs more spot-welding energy and is less forgiving of electrode wear. The right choice depends on the current each parallel group has to carry, so send us the pack configuration and the continuous discharge you are designing for.",
      },
      {
        question: "What is the difference between a fuse and a no-fuse strip pattern?",
        answer:
          "A fuse pattern has a deliberately narrowed section at each cell tab, so that a single failed cell burns its own link open instead of drawing current from the rest of the parallel group. A no-fuse pattern carries more current but offers no such protection. Zig-zag and honeycomb variants of both are produced.",
      },
      {
        question: "Can you punch nickel strip to our own cell spacing?",
        answer:
          "Yes. The strips are punched to a centre distance, and we hold tooling across a range from 18.5 mm to 34.5 mm. Send the cell format, the centre distance and the parallel count and we will confirm whether it runs on existing tooling or needs a new die.",
      },
    ],
  } satisfies GradeSpec,

  "copper-busbar": {
    character:
      "High-conductivity copper bar for pack-level current paths, where the conductor carries the combined output of many parallel groups rather than the current of a single cell.",
    standards: ["ASTM B187"],
    sizes: [],
    applications: [
      { sector: "EV battery packs", detail: "Module-to-module and pack-level current paths, and connections to the main contactor." },
      { sector: "Energy storage", detail: "Distribution busbars inside stationary storage cabinets." },
      { sector: "Electrical distribution", detail: "Switchgear, panel boards and earthing connections." },
    ],
    faqs: [
      {
        question: "When should a pack use a copper busbar instead of nickel strip?",
        answer:
          "They do different jobs. Nickel strip connects cell to cell, because it spot welds to the cell can and resists corrosion at the joint. Copper busbar carries the pack-level current, where copper's much higher conductivity matters and nothing is being welded to a cell can. Most packs use both.",
      },
    ],
  } satisfies GradeSpec,
});

/**
 * Battery strip fitment, by cell format.
 *
 * SOURCE: `NICKEL CUSTOM SIZE AND DATA.xlsx` on the company share — 41 rows of
 * real produced sizes, aggregated by cell format.
 *
 * WHY THIS SHAPE, AND WHY IT DIFFERS FROM nickelbusbar.com
 *
 * nickelbusbar.com organises the same products by material type — pure nickel,
 * nickel-plated, custom. That answers "which material do I need?".
 *
 * This table organises by CELL FORMAT instead, because that is the question a
 * pack designer actually arrives with: "I am building on 21700 cells in 3P, what
 * strip fits?" Same products, a different index, a different search intent, and
 * therefore not a duplicate of the sister site — the two rank for different
 * queries rather than competing for one. See ARCHITECTURE.md §0.
 *
 * `cellDiameterMm` is the centre distance the strip is punched to, which is what
 * has to match the pack layout — not the cell's own diameter.
 */
export type CellFitment = {
  format: string;
  /** Centre-distance range the strips are punched to. */
  cellDiameterMm: string;
  widthMm: string;
  thicknessMm: string;
  configurations: string[];
  patterns: string[];
  forms: string[];
  variants: number;
};

export const BATTERY_STRIP_FITMENT: CellFitment[] = [
  {
    format: "18650",
    cellDiameterMm: "18.5 – 20.2",
    widthMm: "25.5 – 64",
    thicknessMm: "0.15, 0.20",
    configurations: ["2P", "3P", "4P"],
    patterns: ["H-type", "H-type plated", "Zig-zag honeycomb fuse", "Zig-zag double fuse", "Zig-zag no-fuse", "S-type honeycomb fuse", "Slant H-type 3P"],
    forms: ["Strip", "Coil"],
    variants: 15,
  },
  {
    format: "21700",
    cellDiameterMm: "21.7 – 23.0",
    widthMm: "31 – 76.5",
    thicknessMm: "0.15, 0.20",
    configurations: ["2P", "3P", "4P"],
    patterns: ["H-type", "H-type boxed", "H-type double fuse", "H-type fuse custom"],
    forms: ["Strip", "Coil"],
    variants: 10,
  },
  {
    format: "26650",
    cellDiameterMm: "27.5",
    widthMm: "38",
    thicknessMm: "0.20",
    configurations: ["2P"],
    patterns: ["H-type boxed 18 × 18 mm"],
    forms: ["Coil"],
    variants: 1,
  },
  {
    format: "32650",
    cellDiameterMm: "32.5 – 34.5",
    widthMm: "45 – 187.5",
    thicknessMm: "0.15, 0.20",
    configurations: ["2P", "4P"],
    patterns: ["H-type", "H-type boxed", "H-type plated"],
    forms: ["Strip"],
    variants: 7,
  },
  {
    format: "32700",
    cellDiameterMm: "33.2 – 33.3",
    widthMm: "40 – 72.8",
    thicknessMm: "0.15, 0.20",
    configurations: ["2P"],
    patterns: ["Zig-zag honeycomb", "Slant H-type offset honeycomb"],
    forms: ["Strip"],
    variants: 3,
  },
];

/**
 * Per-cell-format nickel strip pages, generated from the fitment data above.
 *
 * Generated rather than hand-written so a page can never claim a size the source
 * spreadsheet does not contain. Each page covers one cell format, which is the
 * axis this site indexes on.
 */
for (const fit of BATTERY_STRIP_FITMENT) {
  GRADE_SPECS[`nickel-strip-${fit.format}`] = {
    // Name already contains "Strip"; appending the form gives "Strip Strip".
    seoForm: null,
    character: STRIP_COPY[`nickel-strip-${fit.format}`]?.character ?? `Pure nickel interconnect strip punched for ${fit.format} cylindrical cells at ${fit.cellDiameterMm} mm centre distance. We have produced ${fit.variants} size${fit.variants === 1 ? "" : "s"} in this format across ${fit.configurations.join(", ")} configurations.`,
    standards: ["ASTM B162"],
    sizes: fit.forms.map((form) => ({
      form,
      thicknessMm: fit.thicknessMm,
      widthMm: fit.widthMm,
      lengthMm: form === "Coil" ? "Continuous" : "Cut to pack length",
    })),
    applications: [
      { sector: "EV battery packs", detail: `Cell-to-cell interconnection in ${fit.format} packs, ${fit.configurations.join(", ")} parallel groups.` },
      { sector: "Energy storage", detail: "Stationary storage modules built on cylindrical cells." },
      { sector: "Power tools & e-mobility", detail: "Compact packs where the strip pattern has to carry current in a tight footprint." },
    ],
    faqs: [
      ...(STRIP_COPY[`nickel-strip-${fit.format}`]?.faqs ?? []),
      {
        question: `Which strip patterns are available for ${fit.format} cells?`,
        answer: `We have produced ${fit.patterns.join(", ")} for this format. Fuse patterns narrow the link at each cell tab so a failed cell burns its own connection open instead of drawing from the rest of the parallel group; no-fuse patterns carry more current without that protection.`,
      },
      {
        question: `What centre distance do your ${fit.format} strips use?`,
        answer: `${fit.cellDiameterMm} mm. Centre distance, not cell diameter, is the dimension that has to match your pack layout. It is set by the holder and the spacing you design to. Send us the centre distance and parallel count and we will confirm whether it runs on existing tooling.`,
      },
    ],
  };
}

GRADE_SPECS["plain-nickel-strip"] = {
  seoForm: null,
  character: STRIP_COPY["plain-nickel-strip"].character,
  standards: ["ASTM B162"],
  sizes: [
    { form: "Coil", thicknessMm: "0.10 – 1.0", widthMm: "2 – 50", lengthMm: "Continuous" },
    { form: "Cut lengths", thicknessMm: "0.10 – 1.0", widthMm: "2 – 50", lengthMm: "Cut to order" },
  ],
  applications: [
    { sector: "Battery packs", detail: "Series links, tabs and balance leads where a punched pattern does not fit." },
    { sector: "Prototypes and repair", detail: "Short runs and one-off layouts cut by hand from coil." },
    { sector: "Electrical parts", detail: "Contacts and terminals that need a weldable, corrosion-resistant conductor." },
  ],
  faqs: STRIP_COPY["plain-nickel-strip"].faqs,
};

/**
 * Metal powder for additive manufacturing.
 *
 * SOURCE: the company's own metal-powder line. Seventeen grades have a technical
 * datasheet (RSH-DS-…, Rev 1) whose figures are held in powder-datasheets.ts; their
 * particle-size cuts come from it. H13 and MS1 have no datasheet yet and keep the
 * general PSD-to-process mapping below, which is established AM-industry convention
 * (cross-referenced against metal-am.com, ScienceDirect and MDPI in the marketing
 * research on the Z: share), not a claim unique to this company. Standards are
 * public ASTM/DIN/ISO designations.
 *
 * ⚠️ The powder line is a RECENT addition. Do not attach the years-in-business heritage claim to it, and do
 * not attribute it to the Nippon Steel partnership — that covers hot-rolled plate
 * only. Standing correction, see BUSINESS_REQUIREMENTS.md §3.
 */
export type PsdCut = { cut: string; process: string };

export const POWDER_PSD: PsdCut[] = [
  { cut: "5 – 25 µm", process: "Binder jetting, fine MIM" },
  { cut: "15 – 53 µm", process: "Laser powder bed fusion (L-PBF, SLM, DMLS)" },
  { cut: "45 – 105 µm", process: "Directed energy deposition, thermal spray" },
  { cut: "45 – 150 µm", process: "DED, blown powder" },
  { cut: "53 – 150 µm", process: "Electron beam melting, coarse binder jetting" },
];

type PowderInfo = {
  /** The alloy as a buyer names it, used in the FAQ question. */
  label: string;
  family: string;
  /** AM and material standards named on the datasheet; shown on the page and used in titles. */
  standards: string[];
  character: string;
  uses: [string, string][];
  faqs?: { question: string; answer: string }[];
};

const POWDERS: Record<string, PowderInfo> = {
  "powder-ss316l": {
    label: "316L",
    family: "Iron",
    standards: ["ASTM F3184"],
    character: "Austenitic stainless powder and the most widely printed metal in additive manufacturing. Corrosion resistant, readily weldable and forgiving of parameter variation, which makes it the usual starting point for a new process.",
    uses: [["Chemical processing", "Corrosion-resistant printed parts and fluid handling components."], ["Medical", "Surgical instruments and non-implant devices."], ["General engineering", "Jigs, fixtures and functional prototypes."]],
  },
  "powder-17-4ph": {
    label: "17-4PH",
    family: "Iron",
    standards: ["ASTM F899"],
    character: "Precipitation-hardening martensitic stainless powder. Printed parts reach high strength through a simple age-hardening step, with good corrosion resistance. Supplied in four cuts from the finest MIM and binder-jet grade to laser powder bed fusion.",
    uses: [["Aerospace", "Brackets, fittings and structural parts."], ["Tooling", "Strong printed inserts and fixtures."], ["Chemical processing", "Components that need strength and corrosion resistance together."]],
  },
  "powder-15-5ph": {
    label: "15-5PH",
    family: "Iron",
    standards: [],
    character: "Precipitation-hardening martensitic stainless powder, close in chemistry to 17-4PH. Printed parts reach high strength after an age-hardening heat treatment, with good corrosion resistance.",
    uses: [["Aerospace", "Brackets, fittings and structural parts."], ["Tooling", "Strong printed inserts and fixtures."], ["Chemical processing", "Components that need strength and corrosion resistance together."]],
  },
  "powder-h13": {
    label: "H13",
    family: "Iron",
    standards: ["AISI H13", "DIN 1.2344"],
    character: "Hot-work tool steel powder. Retains hardness at temperature, which is what makes it the grade for printed tooling that has to survive repeated thermal cycling.",
    uses: [["Tooling", "Conformal-cooling inserts and die repair, where printed channels follow the part geometry."], ["Die casting", "Cores and inserts running hot cycle after cycle."]],
  },
  "powder-ms1": {
    label: "MS1",
    family: "Iron",
    standards: ["DIN 1.2709"],
    character: "Maraging steel powder. Prints in a soft condition and reaches very high strength through a simple low-temperature age-hardening step, with little distortion.",
    uses: [["Tooling", "High-strength inserts and moulds age-hardened after printing."], ["Aerospace", "Load-bearing brackets and fixtures."], ["Motorsport", "Highly stressed components needing strength after a simple heat treatment."]],
  },
  "powder-inconel-718": {
    label: "Inconel 718",
    family: "Nickel",
    standards: ["ASTM F3055", "AMS 5662", "AMS 5664"],
    character: "Precipitation-hardening nickel superalloy powder, and the most printed superalloy. Holds strength and creep resistance at high temperature while remaining weldable enough to print reliably.",
    uses: [["Aerospace", "Turbine components, brackets and ducting in hot sections."], ["Oil & gas", "Downhole and subsea hardware."], ["Energy", "Combustion and hot-gas-path parts."]],
  },
  "powder-inconel-625": {
    label: "Inconel 625",
    family: "Nickel",
    standards: ["ASTM F3056", "AMS 5666", "AMS 5837"],
    character: "Solid-solution-strengthened nickel-chromium-molybdenum powder. Chosen over 718 where corrosion resistance across a wide range of media matters more than peak strength.",
    uses: [["Chemical processing", "Printed components in aggressive acid and chloride service."], ["Marine & subsea", "Seawater-exposed hardware."], ["Aerospace", "Exhaust and hot-section parts where corrosion governs."]],
  },
  "powder-inconel-939": {
    label: "Inconel 939",
    family: "Nickel",
    standards: [],
    character: "Gamma-prime strengthened nickel-base superalloy powder with high chromium and cobalt. No UNS number has been assigned to this alloy; it is specified by its composition, which is the table below.",
    uses: [["Aerospace", "Hot-section turbine components."], ["Energy", "Gas-turbine parts under sustained heat and load."]],
  },
  "powder-ti64": {
    label: "Ti-6Al-4V Grade 5",
    family: "Titanium",
    standards: ["ASTM F2924", "ASTM F1472"],
    character: "The workhorse titanium alloy in powder form, supplied to ASTM F2924. Strength-to-weight is the reason it is specified. For implants, see the Grade 23 ELI powder, which has tighter interstitial limits.",
    uses: [["Aerospace", "Structural brackets, mounts and lightweighted assemblies."], ["Motorsport", "Lightweight highly stressed components."], ["Industrial", "Light, strong tooling and functional parts."]],
  },
  "powder-ti64-eli": {
    label: "Ti-6Al-4V Grade 23 ELI",
    family: "Titanium",
    standards: ["ASTM F3001", "ASTM F136"],
    character: "Ti-6Al-4V Extra Low Interstitial powder, supplied to ASTM F3001. Lower oxygen and iron than Grade 5, which gives better ductility and fracture toughness and is why it is the grade specified for implants.",
    uses: [["Medical", "Orthopaedic implants, printed to the ELI specification."], ["Aerospace", "Damage-tolerant structural parts."]],
  },
  "powder-cpti-gr2": {
    label: "CP titanium",
    family: "Titanium",
    standards: ["ASTM F67", "ISO 5832-2"],
    character: "Commercially pure titanium powder in Grade 1 and Grade 2. Lower strength than Ti-6Al-4V, but better corrosion resistance and biocompatibility with no alloying additions. Grade 1 is the softer, more ductile of the two.",
    uses: [["Medical", "Dental and implant components where an unalloyed surface is wanted."], ["Chemical processing", "Corrosion-resistant printed parts."]],
  },
  "powder-cocrmo": {
    label: "CoCrMo",
    family: "Cobalt",
    standards: ["ASTM F3213", "ASTM F75"],
    character: "Cobalt-chrome-molybdenum powder to ASTM F75. Very high wear resistance and biocompatibility, which is why it dominates printed dental and joint-bearing surfaces.",
    uses: [["Medical & dental", "Crowns, bridges, and joint-bearing surfaces."], ["Aerospace", "Wear-resistant hot-section components."]],
  },
  "powder-cocrwmo": {
    label: "CoCrWMo",
    family: "Cobalt",
    standards: ["ISO 22674"],
    character: "Cobalt-chrome-tungsten-molybdenum alloy powder, classified ISO 22674 Type 5, with nickel held to 0.10 % maximum.",
    uses: [["Dental", "Crowns, bridges and partial denture frameworks."]],
  },
  "powder-cocrw": {
    label: "CoCrW",
    family: "Cobalt",
    standards: ["ISO 22674"],
    character: "Cobalt-chrome-tungsten alloy powder, classified ISO 22674 Type 5, with nickel held to 0.10 % maximum and beryllium to 0.0001 %. Supplied in two fine laser powder bed fusion cuts.",
    uses: [["Dental", "Dental restorations."]],
  },
  "powder-alsi10mg": {
    label: "AlSi10Mg",
    family: "Aluminium",
    standards: ["ASTM F3318", "AMS 7018"],
    character: "Near-eutectic aluminium-silicon casting alloy in powder form, specified as EN AC-43000. The standard printed aluminium: light, thermally conductive and dimensionally stable. Supplied in four cuts from 15 – 45 µm for laser powder bed fusion to 32 – 80 µm for directed energy deposition.",
    uses: [["Automotive & EV", "Lightweight housings, heat exchangers and cooling channels."], ["Aerospace", "Weight-critical brackets and ducting."], ["Electronics", "Heat sinks exploiting printed internal geometry."]],
  },
  "powder-al-7075": {
    label: "Aluminium 7075",
    family: "Aluminium",
    standards: [],
    character: "High-strength aluminium-zinc-magnesium-copper powder, supplied in a 45 – 106 µm cut. 7075 is prone to hot cracking in laser powder bed fusion, so confirm the process and parameters with us before ordering.",
    uses: [["Aerospace", "Lightweight structural parts."], ["Motorsport", "Strong, light components."]],
  },
  "powder-al-995": {
    label: "Aluminium 99.5",
    family: "Aluminium",
    standards: [],
    character: "Commercially pure aluminium powder, 99.5 % minimum, supplied in a 15 – 53 µm cut. Soft and ductile, with the highest thermal and electrical conductivity of the aluminium powders.",
    uses: [["Thermal management", "Printed heat-transfer parts where conductivity matters more than strength."], ["Electrical", "Conductive printed components."]],
  },
  "powder-tungsten": {
    label: "Tungsten",
    family: "Refractory",
    standards: [],
    character: "Pure tungsten powder, 99.0 % minimum, supplied in a 15 – 45 µm cut. The highest melting point of any metal and very dense, which suits parts that have to withstand extreme heat or absorb radiation.",
    uses: [["High-temperature parts", "Components in extreme heat."], ["Radiation shielding", "Dense collimators and shields."]],
  },
  "powder-al2o3-nano": {
    label: "alumina nanopowder",
    family: "Ceramic",
    standards: [],
    character: "Aluminium oxide (alumina) nanopowder below 100 nm, 99 % pure, with Mohs hardness 9. A ceramic powder, not a powder-bed feedstock: it is used in composites and coatings.",
    uses: [["Composites", "A hard reinforcing phase."], ["Coatings", "Hard, wear-resistant coating formulations."]],
    faqs: [
      {
        question: "Can this alumina nanopowder be used in a powder bed fusion machine?",
        answer:
          "No. It is a ceramic nanopowder supplied for composites and coatings, not a spherical feedstock for laser or electron-beam machines. Tell us what you are making and we will say whether it suits.",
      },
      {
        question: "Is a Certificate of Analysis supplied?",
        answer: "Yes, batch-wise with every lot, reporting the chemistry for the batch supplied.",
      },
    ],
  },
};

for (const [slug, p] of Object.entries(POWDERS)) {
  const sheet = powderSheet(slug);

  // Where the company has a datasheet, the real cuts for this grade; otherwise
  // the general guidance, which is a convention of the process, not a spec.
  const sizes: SizeRow[] = sheet
    ? sheet.psd.cuts.map((c) => ({
        form: c.application ?? "Supplied cut",
        thicknessMm: c.cut,
        widthMm: slug === "powder-al2o3-nano" ? "Nanopowder" : "Gas atomised, spherical",
        lengthMm: "Certificate of Analysis with every lot",
      }))
    : POWDER_PSD.map((c) => ({
        form: c.process,
        thicknessMm: c.cut,
        widthMm: "Gas atomised, spherical",
        lengthMm: "Certificate of Analysis with every lot",
      }));

  GRADE_SPECS[slug] = {
    // `form` here is the AM process, not a product form.
    seoForm: null,
    character: p.character,
    standards: p.standards,
    sizes,
    applications: p.uses.map(([sector, detail]) => ({ sector, detail })),
    faqs: p.faqs ?? [
      {
        question: `Which particle size cut of ${p.label} powder do I need?`,
        answer:
          "The micron cut, not the chemistry, decides which machine can run the powder. Binder jetting and fine MIM take the finest cut; laser powder bed fusion runs the mid range; directed energy deposition and electron beam melting need coarser, more flowable powder that will feed through a nozzle or resist scatter under the beam. Tell us your machine and process and we will match the cut.",
      },
      {
        question: "Is a Certificate of Analysis supplied?",
        answer:
          "Yes, batch-wise with every lot. Powder is referenced to its ASTM or DIN designation, and the certificate reports the chemistry for the batch supplied.",
      },
    ],
  };
}

export function gradeSpec(slug: string): GradeSpec | null {
  return GRADE_SPECS[slug] ?? null;
}

/** True when a grade has any published size data. */
export function hasSizes(slug: string): boolean {
  return (GRADE_SPECS[slug]?.sizes.length ?? 0) > 0;
}
