/**
 * Pure nickel strip photographs for the Nickel 200 and N6 grade pages, from the
 * company's RSH-watermarked stock photos.
 *
 *   node scripts/import-nickel-photos.mjs
 *   node scripts/build-image-sizes.mjs
 *
 * None of them carries a grade marking, so the site captions them as the material
 * family and not as N6 or 200 (NICKEL_STRIP_SHOTS in src/lib/images.ts).
 */
import { existsSync } from "node:fs";
import sharp from "sharp";

const SRC =
  "Z:/Photos - Stock, Infra/Product-wise Photos/Nickel & Nickel Alloys/Coils, Precision Strip Coils/Pure Nickel Strip RSH Watermark";
const OUT = "public/images/products";

/** [source, output name] */
const PHOTOS = [
  ["9.jpg", "pure-nickel-strip-wide-coil-unrolled"],
  ["Pure Nickel Strips (2).jpg", "pure-nickel-strip-coils-three-widths"],
  ["8.jpg", "pure-nickel-strip-coil-with-loose-end"],
  ["Pure Nickel Strips.jpg", "pure-nickel-strip-coil-laid-flat"],
  ["3.jpg", "pure-nickel-strip-wide-coil-angled"],
  ["7.jpg", "pure-nickel-strip-wide-coil-upright"],
  ["Pure Nickel Strip (3).jpg", "pure-nickel-strip-narrow-coil"],
  ["13.jpg", "pure-nickel-strip-wide-ring"],
];

for (const [source, name] of PHOTOS) {
  const file = `${SRC}/${source}`;
  if (!existsSync(file)) {
    console.log("skipped (source not found)", file);
    continue;
  }
  for (const [suffix, size, quality] of [["", 1000, 76], ["-sm", 600, 66]]) {
    await sharp(file)
      .rotate()
      .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toFile(`${OUT}/${name}${suffix}.webp`);
  }
  console.log("wrote", name);
}
