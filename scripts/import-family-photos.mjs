/**
 * One photograph of its own for each nickel alloy family.
 *
 *   node scripts/import-family-photos.mjs
 *
 * Incoloy, Monel and Nimonic used to borrow the general nickel alloy photograph,
 * so the family cards on /products/nickel-alloys showed the same bars over and
 * over. These are our own rack photographs: the grade is written on the bar ends
 * (X-750, I 800, Nimonic 80A), or the source file is named for it (Monel 400).
 *
 * Each is cropped to 4:3 around the bar ends, the shape of the family cards.
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Photos - Stock, Infra/Product-wise Photos";
const OUT = "public/images/products";

/** [source, output name, crop in source pixels after rotation]. */
const PHOTOS = [
  ["Inconel/Round Bars - Raw/Inconel 750 Bars.jpeg", "inconel-x750-bars", { left: 0, top: 1360, width: 3024, height: 2268 }],
  ["Inconel/Round Bars - Raw/Inconel 800.jpeg", "incoloy-800-bars", { left: 0, top: 260, width: 960, height: 720 }],
  ["Hastelloy/Hestelloy Round Bars - Raw/Monel 400.jpeg", "monel-400-bars", { left: 0, top: 320, width: 1200, height: 900 }],
  ["Inconel/Round Bars - Raw/Multipale Round Bar.jpeg", "nimonic-80a-bar", { left: 100, top: 1330, width: 2600, height: 1950 }],
];

await mkdir(OUT, { recursive: true });
for (const [source, name, crop] of PHOTOS) {
  const file = `${SRC}/${source}`;
  if (!existsSync(file)) {
    console.log("skipped (source not found)", file);
    continue;
  }
  const upright = await sharp(file).rotate().toBuffer();
  for (const [suffix, width, quality] of [["", 1200, 82], ["-sm", 600, 80]]) {
    await sharp(upright)
      .extract(crop)
      .resize({ width, withoutEnlargement: true })
      .sharpen({ sigma: 0.6 })
      .webp({ quality })
      .toFile(`${OUT}/${name}${suffix}.webp`);
  }
  const meta = await sharp(`${OUT}/${name}.webp`).metadata();
  console.log("wrote", name, `${meta.width}x${meta.height}`);
}
