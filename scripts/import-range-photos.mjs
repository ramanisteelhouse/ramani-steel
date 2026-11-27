/**
 * The product-range photographs for the home page.
 *
 *   node scripts/import-range-photos.mjs
 *
 * One photograph per material family, all cropped to the same 4:3 so the range
 * grid reads as one set. Sources are the unwatermarked "Raw" originals under
 * Z:/Photos - Stock, Infra/Product-wise Photos, which are larger and cleaner than
 * the RSH-watermarked copies the category pages use (those carry a large diagonal
 * mark across the middle of the frame). Raw files are unbranded, or carry only our
 * own RSH mark, so they meet the rule that nothing else's branding appears here.
 *
 * Each file is corrected, not recreated: straightened to its EXIF orientation,
 * cropped, levels stretched very slightly, colour lifted a little and sharpened
 * once after the resize. Nothing is added to or removed from the scene, and every
 * photograph still shows the stock it is captioned as showing.
 *
 * Excluded on purpose:
 *  - "Aurico 800H-UNS N08811 Plates .jpg" and every file with the Aurico logo.
 *  - 6Mo and Special stainless have no photograph of their own, so the page shows
 *    a typographic tile for them rather than another family's picture.
 */

import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const ROOT = "Z:/Photos - Stock, Infra/Product-wise Photos/";
const OUT = "public/images/range";

/** crop is { left, top, width, height } in pixels of the upright source. */
const JOBS = [
  {
    slug: "pure-nickel",
    file: "Nickel & Nickel Alloys/Coils, Precision Strip Coils/Precision Coils/IMG_20240326_120533.jpg",
    crop: { left: 200, top: 0, width: 2448, height: 1836 },
  },
  {
    slug: "nickel-alloys",
    file: "Hastelloy/Hestelloy Round Bars - Raw/All grade.jpeg",
    crop: { left: 0, top: 124, width: 1600, height: 1200 },
  },
  {
    slug: "titanium",
    file: "Titanium/Ti Rods All Grade  - Raw/Godown Round bar Images.JPG",
    crop: { left: 700, top: 0, width: 3024, height: 2268 },
  },
  {
    slug: "stainless-steel",
    file: "SS 304 Blocks/SS 304/SS Block (2).jpeg",
    crop: { left: 0, top: 0, width: 1280, height: 960 },
  },
  {
    slug: "duplex-super-duplex",
    file: "Super Duplex/Super Duplex Plates NSSC Japan.jpg",
    crop: { left: 76, top: 0, width: 1424, height: 1068 },
  },
  {
    slug: "busbars",
    file: "Nickel & Nickel Alloys/Nickel Strips + Busbar/Nickel + Copper Busbars Bettery Setup/Nickel + Copper Combo.jpeg",
    crop: { left: 0, top: 21, width: 2861, height: 2146 },
  },
];

await mkdir(OUT, { recursive: true });

function pipeline(file, crop, width) {
  return sharp(ROOT + file)
    .rotate()
    .extract(crop)
    .resize({ width, height: Math.round((width * 3) / 4), fit: "cover" })
    .normalise({ lower: 1, upper: 99 })
    .modulate({ saturation: 1.06 })
    .sharpen({ sigma: 0.9, m1: 0.8, m2: 2 });
}

for (const job of JOBS) {
  const width = Math.min(1200, job.crop.width);
  const full = await pipeline(job.file, job.crop, width).webp({ quality: 80 }).toFile(`${OUT}/${job.slug}.webp`);
  const small = await pipeline(job.file, job.crop, 640).webp({ quality: 76 }).toFile(`${OUT}/${job.slug}-sm.webp`);
  console.log(`${job.slug}: ${full.width}x${full.height} ${(full.size / 1024) | 0} KB, small ${(small.size / 1024) | 0} KB`);
}

/**
 * Powder: our own labelled bottles, from the pack photographs already imported by
 * import-powder-photos.mjs. Cropped to 4:3 around the three CoCrMo bottles.
 */
const powderSrc = "public/images/grades/cocrmo-53-15-cobalt-chrome-powder-three-5kg-bottles.webp";
for (const [suffix, width] of [["", 900], ["-sm", 640]]) {
  const info = await sharp(powderSrc)
    .extract({ left: 150, top: 0, width: 900, height: 675 })
    .resize({ width, height: Math.round((width * 3) / 4) })
    .sharpen({ sigma: 0.7 })
    .webp({ quality: 80 })
    .toFile(`${OUT}/metal-powder${suffix}.webp`);
  console.log(`metal-powder${suffix}: ${info.width}x${info.height} ${(info.size / 1024) | 0} KB`);
}
