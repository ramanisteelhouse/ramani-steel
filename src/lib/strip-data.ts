/**
 * Nickel strip and nickel busbar data.
 *
 * SOURCE: the company's own strip catalogue at nickelbusbar.com (17 listings,
 * read 14 December 2026). Only the facts are taken from it. The wording is written
 * for this site, so the two sites do not publish the same text.
 *
 * Prices are indicative and dated. Change them here.
 */

export const STRIP_PURITY = "99.8% nickel";
export const STRIP_MOQ = "5 kg";
export const STRIP_DESPATCH = "About 7 days from order confirmation";
export const STRIP_THICKNESSES = "0.10, 0.12, 0.15, 0.20, 0.25 and 0.30 mm are standard; others to order";
export const STRIP_WIDTHS = "2 to 50 mm for slit strip; other widths to order";
export const STRIP_PRICES_AS_OF = "December 2026";

/** The pages that describe nickel strip the company makes. */
export const STRIP_SLUGS: ReadonlySet<string> = new Set([
  "nickel-strip-18650", "nickel-strip-21700", "nickel-strip-26650",
  "nickel-strip-32650", "nickel-strip-32700", "plain-nickel-strip", "nickel-busbar",
]);

export type StripRow = {
  cells: "18650" | "21700" | "32650" | "32700" | "plain" | "custom";
  pattern: string;
  layout: string;
  thickness: string;
  size: string;
  /** Rupees per kg, indicative. */
  price: number;
};

const row = (
  cells: StripRow["cells"], pattern: string, layout: string,
  thickness: string, price: number, size = "To your cell pitch",
): StripRow => ({ cells, pattern, layout, thickness, size, price });

export const STRIP_ROWS: StripRow[] = [
  row("18650", "H-type", "2P", "0.15 mm", 4100),
  row("18650", "H-type", "3P", "0.15 mm", 4100),
  row("18650", "H-type", "4P", "0.15 mm", 4100),
  row("18650", "H-type with fuse necks", "2P", "0.15 mm", 4100),
  row("18650", "Honeycomb fuse, H-type", "2P", "0.15 mm", 4100),
  row("18650", "Honeycomb fuse, zig-zag", "2P", "0.15 mm", 4100),
  row("18650", "Zig-zag, no fuse", "2P", "0.20 mm", 4900, "44 mm wide, 19 mm cell distance"),
  row("21700", "H-type", "2P", "0.20 mm", 4100),
  row("21700", "H-type", "4P", "0.20 mm", 4100),
  row("21700", "H-type, double fuse", "2P", "0.20 mm", 5300),
  row("32650", "H-type", "2P", "0.15 mm", 4100),
  row("32700", "Zig-zag honeycomb fuse", "2P", "0.20 mm", 4100),
  row("custom", "Punched to your drawing", "Any", "0.20 mm", 4100, "40 mm wide, 34 mm cell distance"),
  row("custom", "Cut to your pattern", "Any", "0.15 mm", 4100, "To your drawing"),
  row("plain", "Plain, unpunched", "Any", "0.1 to 1.0 mm", 3200, "Slit to your width"),
];

const PAGE_CELLS: Record<string, StripRow["cells"]> = {
  "nickel-strip-18650": "18650",
  "nickel-strip-21700": "21700",
  "nickel-strip-32650": "32650",
  "nickel-strip-32700": "32700",
  "plain-nickel-strip": "plain",
  "nickel-busbar": "custom",
};

/** The listed patterns for a product page; none where the catalogue lists nothing. */
export const stripRows = (slug: string): StripRow[] =>
  STRIP_ROWS.filter((r) => r.cells === PAGE_CELLS[slug]);

export const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

type Faq = { question: string; answer: string };

const orderFaq = (what: string): Faq => ({
  question: `What is the minimum order for ${what}?`,
  answer: `${STRIP_MOQ}. Despatch is about 7 days from order confirmation, and a material test certificate is provided on request.`,
});

const priceFaq = (what: string, rate: string): Faq => ({
  question: `What does ${what} cost per kg?`,
  answer: `As of ${STRIP_PRICES_AS_OF} the indicative rate is ${rate}. The quotation depends on thickness, width, cell pitch, quantity and the nickel market on the day.`,
});

/** Page text for each strip format: what sets it apart, and what buyers ask. */
export const STRIP_COPY: Record<string, { character: string; faqs: Faq[] }> = {
  "nickel-strip-18650": {
    character:
      "Punched nickel strip for 18650 cells, the format with the widest choice of patterns: H-type for 2, 3 or 4 cells in parallel, fused links for 2P groups, and a 44 mm zig-zag without fuses.",
    faqs: [
      {
        question: "Which 18650 strip pattern should I choose?",
        answer:
          "Use H-type when the cells sit in straight rows. Use zig-zag or honeycomb when the holder staggers them. Choose a fused pattern if a shorted cell has to be cut off from its parallel group, and a no-fuse pattern if your protection sits elsewhere in the pack.",
      },
      priceFaq("18650 nickel strip", "₹4,100 per kg for 0.15 mm patterned strip and ₹4,900 per kg for the 0.20 mm zig-zag"),
      orderFaq("18650 nickel strip"),
    ],
  },
  "nickel-strip-21700": {
    character:
      "A 21700 cell is larger than an 18650 and is often asked for more current, so the strip listed for it is the heavier 0.20 mm gauge. It comes as H-type for 2P and 4P groups, and with two fuse necks on each link where every cell needs its own protection.",
    faqs: [
      {
        question: "Why is 21700 strip thicker than most 18650 strip?",
        answer:
          "Each 21700 cell usually delivers more current, and a thicker link has less resistance and runs cooler. It also takes more weld energy, so check your welder settings on 0.20 mm before a production run.",
      },
      priceFaq("21700 nickel strip", "₹4,100 per kg for H-type and ₹5,300 per kg for the double-fuse pattern"),
      orderFaq("21700 nickel strip"),
    ],
  },
  "nickel-strip-32650": {
    character:
      "32650 cells are large cylindrical cells, usually LiFePO4, used in storage packs and light electric vehicles. Their strip is punched to a wide 32.5 to 34.5 mm spacing, listed in H-type at 0.15 mm, with other gauges made to order.",
    faqs: [
      {
        question: "Can 32650 strip be used on 32700 cells?",
        answer:
          "Do not assume so. The two cells are close in size, but the strip has to match the cell distance of your holder. Send the measured centre distance and parallel count and we will confirm which tooling fits.",
      },
      priceFaq("32650 nickel strip", "₹4,100 per kg for 0.15 mm H-type"),
      orderFaq("32650 nickel strip"),
    ],
  },
  "nickel-strip-32700": {
    character:
      "The 32700 is close to the 32650 in size and common in LiFePO4 storage. The listed pattern is a 0.20 mm zig-zag honeycomb with a narrowed neck at each contact, so that one faulty cell is cut off from the rest of its group.",
    faqs: [
      {
        question: "Is the fuse neck on 32700 strip a rated fuse?",
        answer:
          "No. It is a narrowed section designed to open before the rest of the strip does. Test it against the fault current of your own pack, and keep the protection provided by your battery management system.",
      },
      priceFaq("32700 nickel strip", "₹4,100 per kg for the 0.20 mm zig-zag honeycomb fuse pattern"),
      orderFaq("32700 nickel strip"),
    ],
  },
  "plain-nickel-strip": {
    character:
      "Unpunched pure nickel strip, slit from coil to the width you ask for. Pack builders use it for series links, tabs and sense leads, and on layouts where no punched pattern fits. It is Nickel 200 (UNS N02200), from 0.1 to 1.0 mm thick.",
    faqs: [
      {
        question: "Is this pure nickel or nickel-plated steel?",
        answer:
          "Pure nickel, 99.8%, to ASTM B162. Plated steel costs less but has higher resistance and can rust where the plating is cut. If you need to verify a lot, ask for the material test certificate.",
      },
      {
        question: "How much heat does a nickel link give off?",
        answer:
          "Take a link 0.2 mm thick, 40 mm wide and 100 mm long carrying 30 A. With nickel at about 9.5 microhm-cm its resistance is about 1.2 milliohms, so it gives off about 1.1 W. Copper of the same size gives off about 0.2 W. This shows the method and is not a current rating.",
      },
      priceFaq("plain nickel strip", "₹3,200 per kg for 0.1 to 1.0 mm strip"),
      orderFaq("plain nickel strip"),
    ],
  },
};
