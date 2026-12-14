/**
 * Who buys metal powder from Ramani Steel House, and what each one usually needs.
 *
 * Shown on the metal powder page as "Who buys this powder", and offered as the
 * options of the "Your application" field on the powder enquiry form. Keep the
 * labels identical to the form's options: the label is what the sales team reads
 * in the enquiry email.
 *
 * Each entry names alloys the site really stocks (see POWDERS in specs.ts). It
 * does not claim that any grade is certified for a device or a part, because the
 * buyer's own quality system and specification decide that.
 */
export type PowderBuyer = {
  label: string;
  /** One line on what the buyer uses the powder for. */
  text: string;
  /** Grades that buyer most often asks about, as they appear on the site. */
  grades: string[];
};

export const POWDER_BUYERS: PowderBuyer[] = [
  {
    label: "Dental implant manufacturer",
    text: "Titanium and cobalt-chrome powder for implant and framework parts. Tell us the process and the standard your device is made to.",
    grades: ["Ti-6Al-4V Grade 23 ELI", "CP titanium", "CoCrMo"],
  },
  {
    label: "Orthopaedic implant manufacturer",
    text: "Titanium and cobalt-chrome powder for load-bearing implant components built by laser powder bed fusion.",
    grades: ["Ti-6Al-4V Grade 23 ELI", "CoCrMo"],
  },
  {
    label: "Aerospace component manufacturer",
    text: "Nickel superalloys and titanium for high-temperature and lightweight parts. Our AS9120:2018 certificate covers stockist distribution.",
    grades: ["Inconel 718", "Inconel 625", "Ti-6Al-4V Grade 5"],
  },
  {
    label: "Critical machinery part manufacturer",
    text: "Tool and maraging steels, stainless and precipitation-hardening steels for wear, corrosion and high-strength parts.",
    grades: ["H13", "MS1", "316L", "17-4PH", "15-5PH"],
  },
  {
    label: "Additive manufacturing service bureau",
    text: "Any powder on this page, in the particle size cut your machine needs, for laser powder bed fusion (SLM, DMLS) and directed energy deposition (DED).",
    grades: ["316L", "Inconel 718", "Ti-6Al-4V Grade 5", "AlSi10Mg"],
  },
  {
    label: "Thermal spray or laser cladding",
    text: "Powder cut for thermal spray and cladding nozzles. Tell us the process, the substrate and the coating alloy, and we will confirm what we hold.",
    grades: ["Tungsten", "CoCrW", "CoCrWMo", "Inconel 625"],
  },
];

/** The "Your application" options: every buyer above, then the two that are not trades. */
export const POWDER_APPLICATIONS: string[] = [
  ...POWDER_BUYERS.map((b) => b.label),
  "Research or university",
  "Other",
];

/** The smallest metal powder order the company takes. */
export const POWDER_MOQ = "5 kg";

/** The powder brochure, served from public/documents. */
export const POWDER_BROCHURE = {
  href: "/documents/ramani-steel-metal-powder-brochure.pdf",
  label: "Metal powder brochure (PDF, 8 pages, 2.7 MB)",
} as const;
