/**
 * Nickel strip on this site: a short summary and a link.
 *
 * The group's strip topics (patterns, cell sizes, buying guides) belong to
 * nickelbusbar.com, and busbar belongs here, so the two sites do not compete for
 * the same searches. Keep strip pages brief: no size tables or pattern guides.
 * Each page has its own photograph, caption and wording, shared with no other page. No prices anywhere on this site.
 */

export const STRIP_PURITY = "99.8% nickel";
export const STRIP_MOQ = "5 kg";
export const STRIP_DESPATCH = "About 7 days from order confirmation";

const SISTER = "https://www.nickelbusbar.com";

const PAGES: Record<string, { summary: string; caption: string; about: string[]; href: string }> = {
  "nickel-strip-18650": {
    href: `${SISTER}/products`,
    summary: "Pure nickel strip punched for 18650 cells, the 18 mm by 65 mm format, made to your series and parallel layout.",
    caption: "Fused 3P nickel strip for 18650 cells.",
    about: [
      "The photograph shows a 3P fused design. Each weld point sits inside a ring of slits, leaving narrow links meant to open if a single cell faults, with square openings between the cells.",
      "18650 packs use a lot of small cells, so a small error in holder pitch adds up along the strip. Give the centre to centre distance of your holder and the parallel count, and say whether you want fuse links or a plain pattern.",
    ],
  },
  "nickel-strip-21700": {
    href: `${SISTER}/products`,
    summary: "Pure nickel strip punched for 21700 cells (21 mm by 70 mm), supplied to your cell pitch and parallel count.",
    caption: "Coil of fused 2P nickel strip for 21700 cells, 22.5 mm cell centre distance.",
    about: [
      "Shown here is a coil of 2P fused strip at a 22.5 mm cell centre distance. Every contact is ringed by slits, and short bridges around diamond shaped openings hold the two rows together.",
      "21700 packs are often built for higher current than 18650 packs. Tell us the continuous and peak current of each parallel group along with your pitch, so that width and thickness can be chosen to suit.",
    ],
  },
  "nickel-strip-26650": {
    href: `${SISTER}/products`,
    summary: "Pure nickel strip for 26650 cells (26 mm by 65 mm), punched to the pitch of your holder.",
    caption: "4P H-type nickel strip on the coil, shown to illustrate the construction.",
    about: [
      "The coil in the photograph is a 4P H-type pattern, with the slots running in four lines along the strip. It is not a 26650 part: pitch and contact size for 26650 cells are set from your drawing.",
      "26650 holders differ from one maker to another, so a sample holder or a dimensioned sketch saves a round of corrections.",
    ],
  },
  "nickel-strip-32650": {
    href: `${SISTER}/products`,
    summary: "Pure nickel strip for 32650 cells (32 mm by 65 mm), a large cylindrical format often used with lithium iron phosphate chemistry.",
    caption: "H-type nickel strip coils in 2P and 3P widths, shown to illustrate the construction.",
    about: [
      "The photograph shows H-type coils in different parallel widths. They are not 32650 parts: the pitch for a 32 mm cell is taken from your holder.",
      "Large cells need a sound weld at every terminal. Tell us which welder you use and the thickness it can join, so that the strip matches your equipment.",
    ],
  },
  "nickel-strip-32700": {
    href: `${SISTER}/products`,
    summary: "Pure nickel strip for 32700 cells (32 mm by 70 mm), made for the holder and layout of your pack.",
    caption: "Fused honeycomb nickel plate seated on a hexagonal cell holder.",
    about: [
      "Shown is a fused honeycomb plate on a hexagonal cell holder. The cells are staggered, so each row nests into the next and the block is narrower than a square grid of the same cells.",
      "The plate illustrates the construction; contact spacing for 32700 cells follows your holder. Say whether your cells sit staggered or in line.",
    ],
  },
  "plain-nickel-strip": {
    href: `${SISTER}/product/Plain-Nickel-Strips`,
    summary: "Unpunched pure nickel strip, slit from coil to the width you ask for.",
    caption: "Three coils of plain nickel strip bound with steel clips.",
    about: [
      "Plain strip has no punched pattern, so it suits pack builders who cut their own lengths, along with prototype work and repairs.",
      "State the width, thickness and temper, and the quantity by weight or length.",
    ],
  },
  "nickel-busbar": {
    href: `${SISTER}/nickel-busbar-for-battery-applications`,
    summary: "Pure nickel interconnect for lithium-ion packs, made to your drawing.",
    caption: "Three fused 4P nickel interconnect plates.",
    about: [
      "The photograph shows flat 4P fused plates. Each one joins a whole block of cells and is welded on as a single piece, in place of several separate strips.",
      "Send a drawing with the cell positions, contact sizes, thickness and quantity. Where the main current path needs more than nickel can carry comfortably, ask about our copper and clad busbars.",
    ],
  },
};

export const STRIP_SLUGS: ReadonlySet<string> = new Set(Object.keys(PAGES));
export const stripSummary = (slug: string) => PAGES[slug]?.summary ?? "";
export const stripCaption = (slug: string) => PAGES[slug]?.caption ?? "";
export const stripAbout = (slug: string) => PAGES[slug]?.about ?? [];
export const stripCatalogueUrl = (slug: string) => PAGES[slug]?.href ?? `${SISTER}/products`;
