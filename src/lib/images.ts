/**
 * Product imagery.
 *
 * Maps a category slug to the company's own photographs, imported from the Z: share
 * by `scripts/import-assets.mjs`. Every file here is RSH-watermarked or unbranded —
 * never a photo carrying the sister company's Aurico/AAL watermark.
 *
 * `null` is a valid answer. A category with no photograph renders its typographic
 * treatment instead, which looks deliberate; a stock photo of generic metal would
 * not, and would undercut the point of showing real stock.
 *
 * Alt text is written per image rather than generated, because "Inconel round bars"
 * is genuinely more useful to a screen reader and to Google Images than
 * "<category name> product image".
 */

import { assetPath } from "@/lib/build-mode";
import imageSizes from "@/lib/image-sizes.json";
import { stripDesigns } from "@/lib/strip-data";

export type ProductImage = {
  /** 1200px wide. */
  src: string;
  /** 600px wide, for cards and grids. */
  thumb: string;
  alt: string;
  /** Pixel size of `src`, from image-sizes.json. Absent when the file is not in the table. */
  width?: number;
  height?: number;
};

const IMAGE_SIZES: Record<string, number[]> = imageSizes;

/** Adds the pixel size of the image's `src` (the unprefixed served path), when known. */
function sized<T extends ProductImage>(image: T): T {
  const dims = IMAGE_SIZES[image.src];
  return dims ? { ...image, width: dims[0], height: dims[1] } : image;
}

/**
 * Props for next/image inside a positioned box. When the file's pixel size is in
 * image-sizes.json the image gets width and height attributes, so the browser
 * knows its shape before it loads; otherwise it falls back to `fill`. Pair with
 * `absolute inset-0 h-full w-full` so the box still sets the displayed size.
 */
export function boxProps(src: string): { fill: true } | { width: number; height: number } {
  const dims = IMAGE_SIZES[src];
  return dims ? { width: dims[0], height: dims[1] } : { fill: true };
}

/** A photograph from public/images/stock (scripts/import-stock-photos.mjs). */
const shot = (name: string, alt: string): ProductImage => ({
  src: `/images/stock/${name}.webp`,
  thumb: `/images/stock/${name}-sm.webp`,
  alt,
});

/** A strip or busbar photograph from public/images/strip (scripts/import-strip-photos.mjs). */
const strip = (name: string, alt: string): ProductImage => ({
  src: `/images/strip/${name}.webp`,
  thumb: `/images/strip/${name}-sm.webp`,
  alt,
});

const NICKEL_COILS: ProductImage = {
  src: "/images/site/nickel-strip-coils.webp",
  thumb: "/images/site/nickel-strip-coils-sm.webp",
  alt: "Three coils of nickel strip, bound with steel clips",
};

const CATEGORY_IMAGES: Record<string, ProductImage[]> = {
  "pure-nickel": [
    { src: "/images/products/pure-nickel-1.webp", thumb: "/images/products/pure-nickel-1-sm.webp",
      alt: "Pure nickel precision strip coil in Ramani Steel House stock" },
    { src: "/images/products/pure-nickel-2.webp", thumb: "/images/products/pure-nickel-2-sm.webp",
      alt: "Pure nickel strip coil, close view of the rolled edge" },
    { src: "/images/products/pure-nickel-3.webp", thumb: "/images/products/pure-nickel-3-sm.webp",
      alt: "Two banded pure nickel strip coils" },
    shot("nickel-201-sheet-mill-stamp", "Nickel 201 sheet stamped ASTM B162 UNS N02201"),
  ],
  "nickel-alloys": [
    { src: "/images/products/nickel-alloys-1.webp", thumb: "/images/products/nickel-alloys-1-sm.webp",
      alt: "Nickel alloy round bars in assorted diameters" },
    { src: "/images/products/nickel-alloys-2.webp", thumb: "/images/products/nickel-alloys-2-sm.webp",
      alt: "Nickel alloy round bar ends showing mill markings" },
    { src: "/images/products/nickel-alloys-3.webp", thumb: "/images/products/nickel-alloys-3-sm.webp",
      alt: "Bundled nickel alloy round bars in stock" },
  ],
  inconel: [
    { src: "/images/products/inconel-x750-bars.webp", thumb: "/images/products/inconel-x750-bars-sm.webp",
      alt: "Inconel X-750 round bars on the rack, the grade and size written on each end" },
    { src: "/images/products/inconel-2.webp", thumb: "/images/products/inconel-2-sm.webp",
      alt: "Inconel round bar cut ends showing the cross-section" },
    { src: "/images/products/inconel-3.webp", thumb: "/images/products/inconel-3-sm.webp",
      alt: "Inconel sheet and plate stacked in stock" },
    shot("inconel-625-round-bars-mill-tag", "Inconel 625 round bars with the mill's tag"),
  ],
  incoloy: [
    { src: "/images/products/incoloy-800-bars.webp", thumb: "/images/products/incoloy-800-bars-sm.webp",
      alt: "Incoloy 800 round bars of several diameters, marked I 800 on the ends" },
    shot("incoloy-825-plate-nippon-steel", "Incoloy 825 plate with Nippon Steel mill marking"),
    shot("incoloy-800ht-plate-nippon-steel", "Alloy 800HT plate with Nippon Steel Stainless Steel Corporation marking"),
    shot("incoloy-825-plate-edges", "Two Incoloy 825 plates, cut edges stamped with the plate number"),
  ],
  monel: [
    { src: "/images/products/monel-400-bars.webp", thumb: "/images/products/monel-400-bars-sm.webp",
      alt: "Monel 400 round bars on the rack, ends colour-coded orange and blue" },
    shot("monel-400-plate-nippon-steel", "Monel 400 plate with Nippon Steel mill marking for UNS N04400"),
  ],
  nimonic: [
    { src: "/images/products/nimonic-80a-bar.webp", thumb: "/images/products/nimonic-80a-bar-sm.webp",
      alt: "Round bars on the rack, one marked Nimonic 80A on its end" },
  ],
  hastelloy: [
    { src: "/images/products/hastelloy-1.webp", thumb: "/images/products/hastelloy-1-sm.webp",
      alt: "Hastelloy sheet and plate in stock" },
    { src: "/images/products/hastelloy-2.webp", thumb: "/images/products/hastelloy-2-sm.webp",
      alt: "Hastelloy plate surface and edge detail" },
    { src: "/images/products/hastelloy-3.webp", thumb: "/images/products/hastelloy-3-sm.webp",
      alt: "Hastelloy plate stacked for despatch" },
    shot("hastelloy-c22-plate-mill-stamp", "Hastelloy C-22 plate with its mill marking"),
  ],
  titanium: [
    { src: "/images/products/titanium-1.webp", thumb: "/images/products/titanium-1-sm.webp",
      alt: "Titanium rods across commercially pure and alloy grades" },
    { src: "/images/products/titanium-2.webp", thumb: "/images/products/titanium-2-sm.webp",
      alt: "Titanium round bar ends showing grade marking" },
    { src: "/images/products/titanium-3.webp", thumb: "/images/products/titanium-3-sm.webp",
      alt: "Titanium round bar with its end marked for grade identification" },
    shot("titanium-plates-stacked-edges", "Edges of titanium plates stacked in stock"),
  ],
  "stainless-steel": [
    { src: "/images/products/stainless-steel-1.webp", thumb: "/images/products/stainless-steel-1-sm.webp",
      alt: "Stainless steel 304 blocks with sawn faces, in stock" },
    { src: "/images/products/stainless-steel-2.webp", thumb: "/images/products/stainless-steel-2-sm.webp",
      alt: "Stainless steel block, machined face detail" },
    // Deliberately two images, not three. The source folder's third file
    // ("4.jpg" in SS 304 Blocks/RSH Watermark) is not a product photo — it is
    // the blank RSH watermark stamp on an empty canvas, left in the folder by
    // whoever produced the watermarked set. See import-assets.mjs, which now
    // excludes it by name so a re-import cannot reintroduce it.
  ],
  "duplex-super-duplex": [
    { src: "/images/products/duplex-super-duplex-1.webp", thumb: "/images/products/duplex-super-duplex-1-sm.webp",
      alt: "Super duplex plate carrying Nippon Steel Stainless Steel Corporation mill marking" },
    { src: "/images/products/duplex-super-duplex-2.webp", thumb: "/images/products/duplex-super-duplex-2-sm.webp",
      alt: "Super duplex stainless plate in stock" },
    shot("super-duplex-32760-round-bar", "Super duplex F55 round bar, UNS S32760, with its label"),
  ],
  busbars: [
    { src: "/images/products/busbars-1.webp", thumb: "/images/products/busbars-1-sm.webp",
      alt: "Copper busbars manufactured for lithium-ion battery packs" },
    { src: "/images/products/busbars-2.webp", thumb: "/images/products/busbars-2-sm.webp",
      alt: "Copper busbars with a bolted right-angle bend, for lithium-ion battery packs" },
    { src: "/images/products/busbars-3.webp", thumb: "/images/products/busbars-3-sm.webp",
      alt: "Insulated and bare busbars for lithium-ion battery packs" },
    { src: "/images/site/nickel-strip-coils.webp", thumb: "/images/site/nickel-strip-coils-sm.webp",
      alt: "Three coils of nickel strip, bound with steel clips" },
  ],
};

/**
 * The NSSC mill-marked plate.
 *
 * Genuine photographic evidence of the Nippon Steel partnership, which is a far
 * stronger trust signal than restating the claim in prose.
 */
const NSSC_PLATE = {
  src: "/images/products/nssc-plate.webp",
  thumb: "/images/products/nssc-plate-sm.webp",
  alt: "Super duplex plate stamped with Nippon Steel Stainless Steel Corporation mill markings",
};
export const NSSC_IMAGE: ProductImage = {
  ...sized(NSSC_PLATE),
  src: assetPath(NSSC_PLATE.src),
  thumb: assetPath(NSSC_PLATE.thumb),
};

/**
 * Client-visit photographs (scripts/import-visit-photos.mjs). Both are our own,
 * with no other company's branding in frame. Sizes are the real pixel sizes of
 * the files so the page reserves the right space and does not shift on load.
 */
export const VISIT_IMAGES = {
  plaque: {
    src: assetPath("/images/visits/nssc-plaque-visit.webp"),
    thumb: assetPath("/images/visits/nssc-plaque-visit-sm.webp"),
    alt: "Nippon Steel Stainless Steel Corporation representatives with the Ramani Steel House team, holding a commemorative plate marking 50 years of the company",
    width: 1400,
    height: 1283,
  },
  stockroom: {
    src: assetPath("/images/visits/stockroom-client-visit.webp"),
    thumb: assetPath("/images/visits/stockroom-client-visit-sm.webp"),
    alt: "Visitors standing in front of the stock racks at Ramani Steel House, with round bar and plate stored behind them",
    width: 1400,
    height: 1050,
  },
} satisfies Record<string, ProductImage & { width: number; height: number }>;

/**
 * One photograph per material family for the home page's range grid
 * (scripts/import-range-photos.mjs). All 4:3, cleaned from the unwatermarked
 * originals. 6Mo and Special stainless have no photograph, so they are absent here
 * and the page draws a typographic tile for them.
 */
export const RANGE_IMAGES: Record<string, ProductImage & { width: number; height: number; illustrative?: boolean }> = {
  "pure-nickel": {
    src: "/images/range/pure-nickel.webp", thumb: "/images/range/pure-nickel-sm.webp", width: 1000, height: 750,
    alt: "Two coils of pure nickel strip on a blue surface, from Ramani Steel House stock",
  },
  // The brochure's clean photograph of racked round bar: generic, so it is labelled
  // illustrative. Our own marked-bar-end photograph is on the Inconel category page.
  "nickel-alloys": {
    src: "/images/range/brochure-bars.webp", thumb: "/images/range/brochure-bars-sm.webp", width: 1200, height: 900, illustrative: true,
    alt: "Round bars racked in a warehouse",
  },
  titanium: {
    src: "/images/range/titanium.webp", thumb: "/images/range/titanium-sm.webp", width: 1200, height: 900,
    alt: "Round bar stock racked by grade in the Ramani Steel House godown, each bundle colour-coded at the end",
  },
  "stainless-steel": {
    src: "/images/range/brochure-coils.webp", thumb: "/images/range/brochure-coils-sm.webp", width: 1200, height: 900, illustrative: true,
    alt: "Rolled steel coils stored in a warehouse",
  },
  "duplex-super-duplex": {
    src: "/images/range/duplex-super-duplex.webp", thumb: "/images/range/duplex-super-duplex-sm.webp", width: 1200, height: 900,
    alt: "Super duplex plate edges with mill labels reading grade 2507, 10 x 2000 x 6000 mm",
  },
  // Free stock photographs (Pexels), since neither family has a photograph of its own;
    // see scripts/import-tile-photos.mjs. Both show the setting, not our material.
  "6mo-stainless": {
    src: "/images/range/6mo-stainless.webp", thumb: "/images/range/6mo-stainless-sm.webp", width: 1200, height: 900, illustrative: true,
    alt: "Large silver industrial pipework against an evening sky",
  },
  "special-stainless": {
    src: "/images/range/special-stainless.webp", thumb: "/images/range/special-stainless-sm.webp", width: 1200, height: 900, illustrative: true,
    alt: "A piece of metal glowing orange inside an industrial furnace",
  },
  busbars: {
    src: "/images/range/brochure-strip.webp", thumb: "/images/range/brochure-strip-sm.webp", width: 1200, height: 900, illustrative: true,
    alt: "A coil of punched nickel strip of the kind used to connect lithium-ion battery cells",
  },
  "metal-powder": {
    src: "/images/range/metal-powder.webp", thumb: "/images/range/metal-powder-sm.webp", width: 900, height: 675,
    alt: "Labelled 5 kg bottles of CoCrMo and Ti64 spherical metal powder with Ramani Steel House labels",
  },
};

/**
 * Photographs for the industry cards and pages, from the company brochure
 * (scripts/import-brochure-photos.mjs). Stock imagery of the industry, not of our
 * material, so every use is labelled "Illustrative image". The brochure has no
 * pharmaceutical photo; that one is from Pexels (scripts/import-industry-photos.mjs).
 */
export const INDUSTRY_PHOTOS: Record<string, ProductImage & { width: number; height: number }> = {
  aerospace: { src: "/images/industries/aerospace.webp", thumb: "/images/industries/aerospace-sm.webp", width: 648, height: 486, alt: "An aircraft being worked on in a maintenance hangar" },
  "oil-and-gas": { src: "/images/industries/oil-and-gas.webp", thumb: "/images/industries/oil-and-gas-sm.webp", width: 880, height: 660, alt: "A refinery and process plant at dusk" },
  chemical: { src: "/images/industries/chemical.webp", thumb: "/images/industries/chemical-sm.webp", width: 1005, height: 754, alt: "Stainless steel storage tanks at a chemical plant" },
  pharmaceutical: { src: "/images/industries/pharmaceutical.webp", thumb: "/images/industries/pharmaceutical-sm.webp", width: 1200, height: 900, alt: "Technicians in cleanroom suits at a sterile pharmaceutical filling line" },
  medical: { src: "/images/industries/medical.webp", thumb: "/images/industries/medical-sm.webp", width: 827, height: 620, alt: "A surgical team operating, with instruments laid out in the foreground" },
  automobile: { src: "/images/industries/automobile.webp", thumb: "/images/industries/automobile-sm.webp", width: 625, height: 469, alt: "Robots welding car bodies on an automotive assembly line" },
  "ev-battery": { src: "/images/industries/ev-battery.webp", thumb: "/images/industries/ev-battery-sm.webp", width: 1000, height: 750, alt: "An electric vehicle chassis with its lithium-ion battery pack shown" },
  construction: { src: "/images/industries/construction.webp", thumb: "/images/industries/construction-sm.webp", width: 1024, height: 768, alt: "Workers on construction scaffolding at sunset" },
  electrical: { src: "/images/industries/electrical.webp", thumb: "/images/industries/electrical-sm.webp", width: 810, height: 608, alt: "A technician working on a circuit board with a finned heat sink" },
};

/** Further stock views for an industry page's gallery, labelled like the photos above. */
const INDUSTRY_GALLERY: Record<string, ProductImage[]> = {
  pharmaceutical: [
    { src: "/images/industries/pharmaceutical-plant.webp", thumb: "/images/industries/pharmaceutical-plant-sm.webp", alt: "A stainless steel process vessel with sanitary pipework and valves" },
  ],
};

export const industryGallery = (slug: string) =>
  (INDUSTRY_GALLERY[slug] ?? []).map((image) => ({
    ...image, src: assetPath(image.src), thumb: assetPath(image.thumb), illustrative: true as const,
  }));

export const industryPhoto = (slug: string) => {
  const image = INDUSTRY_PHOTOS[slug];
  return image
    ? { ...image, src: assetPath(image.src), thumb: assetPath(image.thumb), illustrative: true as const }
    : null;
};

/**
 * Photographs from the group's other site (scripts/import-reference-photos.mjs):
 * the home hero slider, the product-forms tiles and the processing tiles. Stock
 * imagery of the form or process, not of our material, so every use is labelled
 * "Illustrative image".
 */
const ref = (dir: string, name: string, alt: string, width: number, height: number, small = false) => ({
  src: assetPath(`/images/${dir}/${name}.webp`),
  thumb: assetPath(`/images/${dir}/${name}${small ? "-sm" : ""}.webp`),
  alt, width, height,
});

/** Hero slides: 1600 x 750, with an 800 px copy for phones. */
export const HERO_SLIDES = [
  { label: "Coil", ...ref("hero", "coils", "Rolled steel coils stored in a warehouse", 1600, 750, true) },
  { label: "Round bar", ...ref("hero", "round-bar", "Round bars racked in a warehouse", 1600, 750, true) },
  { label: "Sheet & plate", ...ref("hero", "sheets", "A stack of metal sheets", 1600, 750, true) },
  { label: "Wire", ...ref("hero", "wire", "A coil of metal wire", 1600, 750, true) },
];

/**
 * Product-form tiles, 360 x 360. Titles follow the brochure's product forms.
 *
 * Each tile opens the broadest page for that form, and lists the other pages under
 * it. Titanium is linked for sheet and round bar only: it is not supplied as coil,
 * flat bar, pipe, tube or wire.
 */
const STAINLESS = { label: "Stainless steel", href: "/products/stainless-steel" };
const NICKEL = { label: "Nickel alloys", href: "/products/nickel-alloys" };
const PURE_NICKEL = { label: "Pure nickel", href: "/products/pure-nickel" };
const DUPLEX = { label: "Duplex", href: "/products/duplex-super-duplex" };
const STRIP = { label: "Nickel strip", href: "/products/busbars" };

export const FORM_PHOTOS = [
  { label: "Sheets", links: [STAINLESS, NICKEL, { label: "Titanium sheet", href: "/products/titanium-sheets" }], ...ref("forms", "sheets", "Stacked metal sheets", 360, 360) },
  { label: "Coils", links: [STAINLESS, NICKEL, STRIP], ...ref("forms", "coils", "Rolled steel coils", 360, 360) },
  { label: "Precision strip coils", links: [STRIP, STAINLESS, PURE_NICKEL], ...ref("forms", "precision-strip-coils", "Precision metal strip in coils", 360, 360) },
  { label: "Round bars", links: [STAINLESS, NICKEL, { label: "Titanium round bar", href: "/products/titanium-round-bars" }], ...ref("forms", "round-bar", "Bundled round bars", 360, 360) },
  { label: "Flat bars", links: [STAINLESS, NICKEL, DUPLEX], ...ref("forms", "flat-bar", "Stacked flat bars", 360, 360) },
  { label: "Pipes", links: [STAINLESS, DUPLEX, NICKEL], ...ref("forms", "pipe", "Metal pipes of several diameters", 360, 360) },
  { label: "Tubes", links: [STAINLESS, DUPLEX, NICKEL], ...ref("forms", "tubes", "A bundle of small-bore tubes seen end on", 360, 360) },
  { label: "Wires", links: [NICKEL, STAINLESS, PURE_NICKEL], ...ref("forms", "wires", "A coil of metal wire", 360, 360) },
];

/** Processing tiles, 848 x 424. */
export const PROCESSING_PHOTOS = [
  { label: "Shearing", ...ref("processing", "shearing", "A sheet being fed through a shearing machine", 848, 424) },
  { label: "Slitting", ...ref("processing", "slitting", "A slitting line cutting a steel coil into strips", 848, 424) },
  { label: "Laser cutting", ...ref("processing", "laser-cutting", "A laser head cutting holes in sheet metal", 848, 424) },
  { label: "Waterjet cutting", ...ref("processing", "waterjet-cutting", "A waterjet nozzle cutting a metal plate", 848, 424) },
];

export const rangeImage = (slug: string) => {
  const image = RANGE_IMAGES[slug];
  return image ? { ...image, src: assetPath(image.src), thumb: assetPath(image.thumb) } : null;
};


/**
 * Apply the deployment base path to an image.
 *
 * The tables in this file hold paths as they sit in public/. A deployment under
 * a sub-path (the GitHub Pages preview) needs that prefix added, and next/image
 * will not add it once optimisation is off. Applied at the accessor boundary so
 * every caller gets it without thinking about it.
 */
function based(image: ProductImage): ProductImage {
  return { ...sized(image), src: assetPath(image.src), thumb: assetPath(image.thumb) };
}

/** The designs gallery of a nickel strip or busbar page, with its photographs. */
export function designPhotos(slug: string) {
  return stripDesigns(slug).map((d) => ({
    ...d,
    image: based(strip(d.photo, `${d.name} nickel strip from Ramani Steel House. ${d.note}`)),
  }));
}

export function categoryImages(slug: string): ProductImage[] {
  return (CATEGORY_IMAGES[slug] ?? []).map(based);
}

/**
 * The one photo for a category card.
 *
 * Delegates to categoryPhotos() rather than reading CATEGORY_IMAGES directly, so
 * the homepage card and the category page it links to never disagree about
 * whether a photo exists. They used to: this function had no fallback, so a
 * family with no photos of its own — 6Mo Stainless, Special Stainless — showed a
 * typographic panel on the homepage while its own category page, reading from
 * categoryPhotos(), already showed the warehouse stock photo. Same category,
 * two different answers, from two copies of the same lookup.
 */
export function categoryImage(slug: string): ProductImage | null {
  return categoryPhotos(slug).images[0] ?? null;
}

/** The photo for an industry card: the first of the industry's own image sets. */
export function industryCardImage(
  industrySlug: string,
): (ProductImage & { illustrative?: boolean }) | null {
  // The brochure's photograph of the industry where there is one (labelled
  // illustrative); otherwise the first of our own stock photographs for it.
  const photo = industryPhoto(industrySlug);
  if (photo) return photo;
  const set = industryProfile(industrySlug)?.imageSets[0];
  return set ? (categoryImages(set)[0] ?? null) : null;
}

/**
 * Image for a product, falling back to its category.
 *
 * Individual grades do not have their own photographs yet — the source library is
 * organised by family, not by grade — so an Inconel 625 page shows Inconel bar
 * stock. That is honest: it is a photograph of the family, captioned as such.
 */
export function productImage(
  categorySlug: string,
  index = 0,
): ProductImage | null {
  const set = CATEGORY_IMAGES[categorySlug];
  if (!set || set.length === 0) return null;
  return based(set[index % set.length]);
}

// ---------------------------------------------------------------------------
// Grade, family, stock and illustrative photographs
//
// Every product and category page shows a photograph, but a photograph must never
// claim to be something it is not. So each result carries a `scope`, and pages
// caption by it:
//
//   grade         a photo of this exact grade — its mill stamp or grade mark is
//                 visible in the frame
//   family        our stock of the same material family, captioned as
//                 representative rather than as this grade
//   stock         general warehouse stock, where the family has no photograph yet
//   illustrative  a styled marketing image, not a photograph of stock
// ---------------------------------------------------------------------------

/**
 * What a photograph shows, which decides its caption:
 *  - grade: the grade itself, from stock
 *  - packaged: our own labelled containers of powder
 *  - family / stock: a stand-in for the material family or the warehouse
 *  - illustrative: a styled image, not a photograph of stock
 */
import { industryProfile } from "@/lib/industries";

export type PhotoScope = "grade" | "packaged" | "rendered" | "representative" | "family" | "stock" | "illustrative";

/**
 * A grade photograph, as a plain path in public/.
 *
 * No assetPath() here, deliberately. Every accessor below runs its results
 * through based(), which applies the deployment base path once; applying it here
 * too put it on twice, so on the sub-path preview these images requested
 * /ramani-steel-preview/ramani-steel-preview/images/... and 404'd. It never showed
 * locally or on a root-domain build, where the base path is empty.
 */
const grade = (slug: string, n: number, alt: string): ProductImage => ({
  src: `/images/grades/${slug}-${n}.webp`,
  thumb: `/images/grades/${slug}-${n}-sm.webp`,
  alt,
});

/**
 * A photograph filed under a descriptive name rather than slug-and-number. The
 * file name is read by image search, so "ti64-53-15-titanium-alloy-powder-5kg-
 * container" says more than "powder-ti64-3". Used for the powder pack photos.
 */
const named = (file: string, alt: string): ProductImage => ({
  src: `/images/grades/${file}.webp`,
  thumb: `/images/grades/${file}-sm.webp`,
  alt,
});

/**
 * Pure nickel strip photographs for two grade pages. No grade is marked on the
 * material, so they are captioned as the family (scripts/import-nickel-photos.mjs).
 */
const nickelStrip = (file: string, alt: string): ProductImage => ({
  src: `/images/products/${file}.webp`,
  thumb: `/images/products/${file}-sm.webp`,
  alt,
});

const NICKEL_STRIP_SHOTS: Record<string, ProductImage[]> = {
  "nickel-n6": [
    nickelStrip("pure-nickel-strip-wide-coil-unrolled", "Wide coil of pure nickel strip with its end unrolled"),
    nickelStrip("pure-nickel-strip-coils-three-widths", "Three coils of pure nickel strip in different widths"),
    nickelStrip("pure-nickel-strip-coil-with-loose-end", "Pure nickel strip coil standing on edge with a loose end"),
    nickelStrip("pure-nickel-strip-coil-laid-flat", "Coil of pure nickel strip laid flat, showing the wound edges"),
  ],
  "nickel-200": [
    nickelStrip("pure-nickel-strip-wide-coil-angled", "Wide pure nickel strip coil seen at an angle"),
    nickelStrip("pure-nickel-strip-wide-coil-upright", "Upright coil of wide pure nickel strip"),
    nickelStrip("pure-nickel-strip-narrow-coil", "Narrow pure nickel strip wound into a large ring"),
    nickelStrip("pure-nickel-strip-wide-ring", "Ring coil of wide pure nickel strip on a blue surface"),
  ],
};

const GRADE_IMAGES: Record<string, ProductImage[]> = {
  "nickel-strip-18650": [strip("fused-3p-nickel-strip-18650", "Flat 3P fused nickel strip for 18650 cells with ringed weld points, on a black surface")],
  "nickel-strip-21700": [strip("fused-nickel-strip-coil-21700", "Coil of fused nickel strip for 21700 cells with two rows of ringed weld points")],
  "nickel-strip-26650": [strip("h-type-4p-nickel-strip-coil", "Wide coil of 4P H-type nickel strip standing on edge, with the slotted tail unrolled")],
  "nickel-strip-32650": [strip("h-type-nickel-strip-coils-2p-3p", "Three coils of H-type nickel strip in different widths with their ends unrolled")],
  "nickel-strip-32700": [strip("honeycomb-fused-nickel-plate", "Fused honeycomb nickel plate with triangular openings on a black hexagonal cell holder")],
  "plain-nickel-strip": [NICKEL_COILS],
  "nickel-busbar": [strip("fused-4p-nickel-interconnect-plates", "Three flat fused nickel interconnect plates with a grid of ringed weld points")],
  "copper-busbar": [strip("copper-busbar-punched-set", "Four punched copper busbars with a bolted right-angle connection")],
  // Busbar pages show their own product, not the family's copper photographs
  // (scripts/import-busbar-photos.mjs).
  "aluminium-busbar": [
    named("aluminium-busbar-set-on-blue-surface", "A set of aluminium busbars of different shapes laid on a blue surface"),
    named("aluminium-busbar-bent-and-flat-plate", "A bent aluminium busbar and a flat aluminium busbar plate, each with pressed threaded studs"),
    named("aluminium-busbar-flat-plate-with-studs", "A flat aluminium busbar plate with three pressed threaded studs"),
    named("aluminium-busbar-bent-section", "A bent aluminium busbar section with two pressed threaded studs"),
  ],
  "nickel-plated-copper-busbar": [
    named("nickel-plated-copper-busbar-heat-shrink-sleeved", "Nickel-plated copper busbars with red heat-shrink sleeving over the length and bare punched ends"),
    named("nickel-plated-copper-busbar-sleeved-set", "A set of five heat-shrink sleeved nickel-plated copper busbars"),
    named("nickel-plated-copper-busbar-punched-strip", "A nickel-plated copper busbar strip punched with a column of round holes"),
    named("nickel-plated-copper-busbar-punched-plate", "A nickel-plated copper busbar plate punched with round and square openings"),
  ],

  // Both reuse photographs already imported for their family. The super duplex
  // plate's mill stamp reads "GRADE 2507"; the stainless blocks come from the
  // company's own "SS 304 Blocks" folder. On every other grade in those families
  // the same photographs are captioned as representative, not as that grade.
  "super-duplex-32750": [{
    src: "/images/products/duplex-super-duplex-1.webp",
    thumb: "/images/products/duplex-super-duplex-1-sm.webp",
    alt: "Super duplex plate stamped GRADE 2507, 10 x 2000 x 6000 mm, with Nippon Steel Stainless Steel Corporation mill markings",
  }],
  "stainless-steel-304": [
    {
      src: "/images/products/stainless-steel-1.webp",
      thumb: "/images/products/stainless-steel-1-sm.webp",
      alt: "Two stainless steel 304 blocks with sawn faces, from stock",
    },
    {
      src: "/images/products/stainless-steel-2.webp",
      thumb: "/images/products/stainless-steel-2-sm.webp",
      alt: "Stainless steel 304 block with a sawn face, from stock",
    },
  ],
  "inconel-718": [
    grade("inconel-718", 1, "Inconel 718 sheet, 1.8 mm, with mill marking for UNS N07718 visible across the surface"),
    shot("inconel-718-round-bar-101mm", "Inconel 718 round bar, 101.6 mm, with the mill label for UNS N07718"),
    shot("inconel-718-round-bars-crated", "Inconel 718 round bars packed in a wooden crate"),
    shot("inconel-718-round-bar-ends", "Ends of two large Inconel 718 round bars with mill labels"),
  ],
  "inconel-600": [grade("inconel-600", 1, "Alloy 600 sheet stamped UNS N06600, 3 mm thick")],
  "inconel-601": [grade("inconel-601", 1, "Inconel 601 sheet with its grade marked by hand for identification in stock")],
  "inconel-625": [
    grade("inconel-625", 1, "Inconel 625 sheet, 0.5 mm, with its grade marked by hand for identification in stock"),
    shot("inconel-625-round-bars-mill-tag", "Inconel 625 round bars, 25.4 mm, with the mill's tag"),
    shot("inconel-625-round-bar-ends", "Stamped ends of Inconel 625 round bars stacked on the rack"),
    shot("inconel-625-round-bars-15mm", "Inconel 625 round bars, 15.88 mm, with the mill's tag"),
  ],
  "inconel-x750": [{ src: "/images/products/inconel-x750-bars.webp", thumb: "/images/products/inconel-x750-bars-sm.webp", alt: "Inconel X-750 round bars, grade and size written on each end" }],
  "incoloy-800": [{ src: "/images/products/incoloy-800-bars.webp", thumb: "/images/products/incoloy-800-bars-sm.webp", alt: "Incoloy 800 round bars marked I 800 on the ends" }],
  "monel-k400": [
    { src: "/images/products/monel-400-bars.webp", thumb: "/images/products/monel-400-bars-sm.webp", alt: "Monel 400 round bars with colour-coded ends" },
    shot("monel-400-plate-nippon-steel", "Monel 400 plate with Nippon Steel mill marking for UNS N04400"),
  ],
  "incoloy-825": [
    shot("incoloy-825-plate-nippon-steel", "Incoloy 825 plate with Nippon Steel mill marking for UNS N08825"),
    shot("incoloy-825-plate-edges", "Two Incoloy 825 plates, cut edges stamped with the plate number"),
  ],
  "incoloy-800ht": [shot("incoloy-800ht-plate-nippon-steel", "Alloy 800HT plate with Nippon Steel Stainless Steel Corporation marking")],
  "nickel-201": [shot("nickel-201-sheet-mill-stamp", "Nickel 201 sheet stamped ASTM B162 UNS N02201, 1.5 mm")],
  "super-duplex-32760": [shot("super-duplex-32760-round-bar", "Super duplex F55 round bar, UNS S32760, with its label")],
  "titanium-grade-23": [
    shot("titanium-grade-23-round-bar-marking", "Titanium round bar marked ASTM B348 Grade 23 and ASTM F136"),
    shot("titanium-ti6al4v-eli-round-bar", "Titanium round bar marked Ti6Al4V(E)"),
  ],
  "nimonic-80a": [{ src: "/images/products/nimonic-80a-bar.webp", thumb: "/images/products/nimonic-80a-bar-sm.webp", alt: "Nimonic 80A round bar with its grade written on the end" }],
  "hastelloy-c276": [
    grade("hastelloy-c276", 1, "Hastelloy C276 round bars with colour-coded ends on the stock rack"),
    grade("hastelloy-c276", 2, "Hastelloy C276 coil packed for despatch"),
    shot("hastelloy-c276-plate-mill-stamp", "Alloy C-276 plate stamped UNS N10276, ASTM B575, 3 mm"),
    shot("hastelloy-c276-plates-on-pallets", "Hastelloy C276 plates on wooden pallets"),
  ],
  "hastelloy-c22": [
    grade("hastelloy-c22", 1, "Hastelloy C22 round bars in stock"),
    grade("hastelloy-c22", 2, "Hastelloy C22 coil packed for despatch"),
    shot("hastelloy-c22-plate-mill-stamp", "Hastelloy C-22 plate with its mill marking"),
    shot("hastelloy-c22-plate-thickness-check", "Thickness of a Hastelloy C-22 plate being measured with a micrometer"),
  ],
  // Titanium: photographs from the company's own sheet and bar folders, each
  // grade-marked in the frame (hand-written on the plate or the bar end) or named
  // for its grade in the source file.
  "titanium-grade-2": [
    grade("titanium-grade-2", 1, "Grade 2 titanium sheet on the stock rack, marked Ti Gr 2 and 1.5 mm × 1250 × 1500 by hand"),
    grade("titanium-grade-2", 2, "Grade 2 titanium sheets on the stock rack, grade marked by hand"),
  ],
  "titanium-grade-4": [grade("titanium-grade-4", 1, "Grade 4 titanium sheets stacked, the grade written on each")],
  "titanium-grade-5": [grade("titanium-grade-5", 1, "Grade 5 titanium round bars, ground bright")],
  "titanium-grade-7": [grade("titanium-grade-7", 1, "Grade 7 titanium round bar with its end marked Gr 7")],
  // Photographs of our own labelled packs (see scripts/import-powder-photos.mjs),
  // shown whole so the label stays readable. The first of each leads.
  "powder-ti64": [
    named("ti64-powder-5kg-pack-front-label", "Ti64-53/15 spherical titanium alloy powder, Ti-6Al-4V, in a 5 kg pack with its Ramani Steel House label"),
    named("ti64-powder-5kg-pack-label-close", "Front label of the Ti64-53/15 powder pack showing product number, particle size and lot"),
    named("ti64-powder-5kg-pack-warning-label", "Side of the 5 kg Ti64-53/15 powder pack with the handling warning and QR code"),
  ],
  "powder-cocrmo": [
    named("cocrmo-powder-5kg-bottle-front", "A 5 kg bottle of CoCrMo-53/15 spherical cobalt alloy powder, front label"),
    named("cocrmo-powder-three-5kg-bottles", "Three 5 kg bottles of CoCrMo-53/15 powder with Ramani Steel House labels"),
    named("cocrmo-powder-5kg-bottle-warning-label", "Back of a 5 kg CoCrMo-53/15 powder bottle with the handling warning and QR code"),
  ],
  // Illustrations supplied by the company, not photographs: always captioned so.
  "powder-ss316l": [
    named("ss316l-powder-pail-studio-white", "Illustration of a 25 kg pail of SS316L-53/15 spherical steel alloy powder with a Ramani Steel House label"),
    named("ss316l-powder-pail-studio-cream", "Illustration of the 25 kg SS316L powder pail, film wrapped, on a plain background"),
  ],
  "powder-inconel-718": [
    named("inconel-718-powder-10kg-pack-front", "A 10 kg pack of Inconel 718 spherical alloy powder with a Ramani Steel House label"),
    named("inconel-718-powder-10kg-pack-label-close", "Close-up of the Inconel 718 15/53 powder label showing product number, size, lot and 10 kg quantity"),
  ],
  "powder-alsi10mg": [grade("powder-alsi10mg", 1, "AlSi10Mg aluminium alloy metal powder for additive manufacturing, illustrative image")],
};

/**
 * Photographs for a titanium form page — sheet, plate or round bar — with the
 * caption that says exactly what they show.
 *
 * None of the family photographs fit: all three titanium category images are
 * round bar, and one of them was captioned "sheet stock". These come from the
 * company's own folders. Plate has no photograph of its own, and the caption says
 * so rather than passing sheet off as plate.
 */
const TITANIUM_SHEET_GAUGE = grade(
  "titanium-sheet-gauge", 1, "Thin-gauge titanium sheet unrolled from a coil",
);

const TITANIUM_FORM_PHOTOS: Record<string, { images: ProductImage[]; caption: string }> = {
  "titanium-sheets": {
    images: [
      GRADE_IMAGES["titanium-grade-2"][0],
      TITANIUM_SHEET_GAUGE,
      shot("titanium-sheet-crates-from-japan", "Crated titanium sheet from Japan labelled for Ramani Steel"),
      shot("titanium-sheet-crate-label", "Crate label reading Ramani Steel, made in Japan"),
    ],
    caption:
      "Titanium sheet from our stock: Grade 2 on the racks, thin-gauge sheet unrolled from a coil, and crated sheet from Japan.",
  },
  "titanium-plates": {
    images: [
      shot("titanium-grade-2-plate-marking", "Titanium plate marked Grade 2, ASTM B265, 4 x 1250 x 2500 mm"),
      shot("titanium-plates-stacked-edges", "Edges of titanium plates stacked in stock"),
    ],
    caption: "Titanium plate from our stock: a Grade 2 plate with its marking, and stacked plate edges.",
  },
  "titanium-round-bars": {
    images: [GRADE_IMAGES["titanium-grade-7"][0], GRADE_IMAGES["titanium-grade-5"][0]],
    caption: "Titanium round bar from our stock: Grade 7 with its end marked, and ground Grade 5 bars.",
  },
};

export function titaniumFormPhotos(
  slug: string,
): { images: ProductImage[]; caption: string } | null {
  const set = TITANIUM_FORM_PHOTOS[slug];
  return set ? { images: set.images.map(based), caption: set.caption } : null;
}

/** The picture shown where a grade has no photograph of its own: generic and labelled illustrative. */
export const STOCK_IMAGE: ProductImage = {
  src: assetPath("/images/range/brochure-bars.webp"),
  thumb: assetPath("/images/range/brochure-bars-sm.webp"),
  alt: "Round bars racked in a warehouse",
};

/** Checks on material, for the quality page. */
export const INSPECTION_PHOTOS: ProductImage[] = [
  shot("plate-thickness-micrometer", "A micrometer measuring the thickness of a plate"),
  shot("titanium-plate-16mm-xrf-check", "A handheld XRF analyser reading a 16 mm titanium plate marked ASTM B265"),
  shot("hastelloy-c22-plate-thickness-check", "Thickness of a Hastelloy C-22 plate being measured with a micrometer"),
  shot("round-bar-xrf-check", "A handheld XRF analyser reading the composition of a round bar"),
];

/** Material being packed and moved, for the capability page. */
export const SHIPMENT_PHOTOS: ProductImage[] = [
  shot("nickel-alloy-plate-at-port", "Crated nickel alloy plate on a truck at a container port"),
  shot("crates-loading-on-truck", "Wooden crates being secured on a truck"),
  shot("sheet-pallets-at-container", "Pallets of sheet stacked beside a shipping container"),
  shot("coils-on-trailer", "Coils strapped on a flatbed trailer"),
];

/** Our own stock photographs for the company pages (no shop or premises photographs). */
export const SITE_PHOTOS = {
  nickelStrip: {
    src: assetPath("/images/site/nickel-strip-coils.webp"),
    thumb: assetPath("/images/site/nickel-strip-coils-sm.webp"),
    alt: "Three coils of nickel strip, bound with steel clips",
  },
} satisfies Record<string, ProductImage>;

export type PhotoSet = {
  images: ProductImage[];
  scope: PhotoScope;
  /** Whose pack a representative image shows. */
  of?: string;
  /** True when that image is an illustration rather than a photograph. */
  drawn?: boolean;
};

const isPowder = (slug: string) => slug.startsWith("powder-");

/** Powders shown as photographs of our own packs; the rest are still styled images. */
const PACKED_POWDERS = new Set(["powder-ti64", "powder-cocrmo", "powder-inconel-718"]);

/** Powders shown as illustrations of the pack. */
const RENDERED_POWDERS = new Set(["powder-ss316l"]);

/**
 * Grades with no photograph of their own pack, shown with a related grade's pack
 * instead of a styled pile of powder. The caption always says whose pack it is.
 */
const REPRESENTATIVE_PACK: Record<string, { from: string; name: string }> = {
  "powder-cpti-gr2": { from: "powder-ti64", name: "Ti-6Al-4V (Ti64)" },
  "powder-inconel-625": { from: "powder-inconel-718", name: "Inconel 718" },
  "powder-h13": { from: "powder-ss316l", name: "SS316L" },
  "powder-ms1": { from: "powder-ss316l", name: "SS316L" },
};

/** Pages that show no photograph at all, not even a family one. */
const NO_PHOTO = new Set(["nickel-copper-sandwich-busbar"]);

/**
 * Photographs for a product page, most specific first.
 *
 * Powder without its own image gets none: a warehouse of bar stock on a powder
 * page would misrepresent the product more than an empty space does.
 */
export function productPhotos(slug: string, categorySlug: string): PhotoSet | null {
  if (NO_PHOTO.has(slug)) return null;

  const own = GRADE_IMAGES[slug];
  if (own?.length) {
    const scope: PhotoScope = !isPowder(slug)
      ? "grade"
      : PACKED_POWDERS.has(slug)
        ? "packaged"
        : RENDERED_POWDERS.has(slug)
          ? "rendered"
          : "illustrative";
    return { images: own.map(based), scope };
  }
  const stand = REPRESENTATIVE_PACK[slug];
  if (stand) {
    const images = GRADE_IMAGES[stand.from].slice(0, 1).map(based);
    return { images, scope: "representative", of: stand.name, drawn: RENDERED_POWDERS.has(stand.from) };
  }
  if (categorySlug === "metal-powder") return null;

  const strips = NICKEL_STRIP_SHOTS[slug];
  if (strips) return { images: strips.map(based), scope: "family" };

  const family = CATEGORY_IMAGES[categorySlug];
  if (family?.length) return { images: family.slice(0, 2).map(based), scope: "family" };

  return { images: [STOCK_IMAGE], scope: "stock" };
}

/** Photographs for a category page: its own, or general stock. */
export function categoryPhotos(slug: string): PhotoSet {
  if (slug === "metal-powder") {
    // A wide group shot of our CoCrMo and Ti64 packs leads; the page shows the
    // single packs below it as tiles (see PowderTiles).
    return {
      images: [based(named("cocrmo-53-15-cobalt-chrome-powder-three-5kg-bottles", "CoCrMo and Ti64 spherical metal powder packs with Ramani Steel House labels"))],
      scope: "packaged",
    };
  }
  const own = CATEGORY_IMAGES[slug];
  if (own?.length) return { images: own.map(based), scope: "family" };
  return { images: [STOCK_IMAGE], scope: "stock" };
}

/** Caption text for a photograph, by scope. */
export function photoCaption(scope: PhotoScope, subject: string, of?: string, drawn?: boolean): string {
  switch (scope) {
    case "rendered":
      return `${subject}: illustrative images of the pack. The settings are digitally created and the actual label may differ.`;
    case "representative":
      if (drawn) return `Representative image: an illustration of our ${of} pack, not ${subject}. A photograph of this grade's own pack is not yet available.`;
      return `Representative photograph: this is our ${of} pack, not ${subject}. A photograph of this grade's own pack is not yet available.`;
    case "grade":
      return `${subject} from our stock.`;
    case "family":
      return "From our stock. It shows this material family, not necessarily this exact grade.";
    case "stock":
      return "Illustrative image. A photograph of this material is not yet available.";
    case "packaged":
      return `${subject}: pack photographs. Lot numbers change with every batch.`;
    case "illustrative":
      return "Illustrative image.";
  }
}
