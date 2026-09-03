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

export type ProductImage = {
  /** 1200px wide. */
  src: string;
  /** 600px wide, for cards and grids. */
  thumb: string;
  alt: string;
};

const CATEGORY_IMAGES: Record<string, ProductImage[]> = {
  "pure-nickel": [
    { src: "/images/products/pure-nickel-1.webp", thumb: "/images/products/pure-nickel-1-sm.webp",
      alt: "Pure nickel precision strip coil in Ramani Steel House stock" },
    { src: "/images/products/pure-nickel-2.webp", thumb: "/images/products/pure-nickel-2-sm.webp",
      alt: "Pure nickel strip coil, close view of the rolled edge" },
    { src: "/images/products/pure-nickel-3.webp", thumb: "/images/products/pure-nickel-3-sm.webp",
      alt: "Pure nickel strip coils stacked in the Mumbai warehouse" },
  ],
  "nickel-alloys": [
    { src: "/images/products/nickel-alloys-1.webp", thumb: "/images/products/nickel-alloys-1-sm.webp",
      alt: "Nickel alloy round bars in assorted diameters" },
    { src: "/images/products/nickel-alloys-2.webp", thumb: "/images/products/nickel-alloys-2-sm.webp",
      alt: "Nickel alloy round bar ends showing mill markings" },
    { src: "/images/products/nickel-alloys-3.webp", thumb: "/images/products/nickel-alloys-3-sm.webp",
      alt: "Bundled nickel alloy bar stock" },
  ],
  inconel: [
    { src: "/images/products/inconel-1.webp", thumb: "/images/products/inconel-1-sm.webp",
      alt: "Inconel round bars in stock" },
    { src: "/images/products/inconel-2.webp", thumb: "/images/products/inconel-2-sm.webp",
      alt: "Inconel round bar cross-sections" },
    { src: "/images/products/inconel-3.webp", thumb: "/images/products/inconel-3-sm.webp",
      alt: "Inconel sheet and plate stock" },
  ],
  hastelloy: [
    { src: "/images/products/hastelloy-1.webp", thumb: "/images/products/hastelloy-1-sm.webp",
      alt: "Hastelloy sheet and plate in stock" },
    { src: "/images/products/hastelloy-2.webp", thumb: "/images/products/hastelloy-2-sm.webp",
      alt: "Hastelloy plate surface and edge detail" },
    { src: "/images/products/hastelloy-3.webp", thumb: "/images/products/hastelloy-3-sm.webp",
      alt: "Hastelloy plate stacked for despatch" },
  ],
  titanium: [
    { src: "/images/products/titanium-1.webp", thumb: "/images/products/titanium-1-sm.webp",
      alt: "Titanium rods across commercially pure and alloy grades" },
    { src: "/images/products/titanium-2.webp", thumb: "/images/products/titanium-2-sm.webp",
      alt: "Titanium round bar ends showing grade marking" },
    { src: "/images/products/titanium-3.webp", thumb: "/images/products/titanium-3-sm.webp",
      alt: "Titanium sheet stock" },
  ],
  "stainless-steel": [
    { src: "/images/products/stainless-steel-1.webp", thumb: "/images/products/stainless-steel-1-sm.webp",
      alt: "Stainless steel 304 blocks in stock" },
    { src: "/images/products/stainless-steel-2.webp", thumb: "/images/products/stainless-steel-2-sm.webp",
      alt: "Stainless steel block, machined face detail" },
    { src: "/images/products/stainless-steel-3.webp", thumb: "/images/products/stainless-steel-3-sm.webp",
      alt: "Stainless steel block stock ready for cutting" },
  ],
  "duplex-super-duplex": [
    { src: "/images/products/duplex-super-duplex-1.webp", thumb: "/images/products/duplex-super-duplex-1-sm.webp",
      alt: "Super duplex plate carrying Nippon Steel Stainless Corporation mill marking" },
    { src: "/images/products/duplex-super-duplex-2.webp", thumb: "/images/products/duplex-super-duplex-2-sm.webp",
      alt: "Super duplex stainless plate in stock" },
  ],
  busbars: [
    { src: "/images/products/busbars-1.webp", thumb: "/images/products/busbars-1-sm.webp",
      alt: "Copper busbars manufactured for lithium-ion battery packs" },
    { src: "/images/products/busbars-2.webp", thumb: "/images/products/busbars-2-sm.webp",
      alt: "Nickel-plated aluminium busbars" },
    { src: "/images/products/busbars-3.webp", thumb: "/images/products/busbars-3-sm.webp",
      alt: "H-type nickel strips for battery cell interconnection" },
  ],
};

/**
 * The NSSC mill-marked plate.
 *
 * Genuine photographic evidence of the Nippon Steel partnership, which is a far
 * stronger trust signal than restating the claim in prose.
 */
export const NSSC_IMAGE: ProductImage = {
  src: "/images/products/nssc-plate.webp",
  thumb: "/images/products/nssc-plate-sm.webp",
  alt: "Super duplex plate stamped with Nippon Steel Stainless Corporation mill markings",
};

export function categoryImages(slug: string): ProductImage[] {
  return CATEGORY_IMAGES[slug] ?? [];
}

export function categoryImage(slug: string): ProductImage | null {
  return CATEGORY_IMAGES[slug]?.[0] ?? null;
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
  return set[index % set.length];
}
