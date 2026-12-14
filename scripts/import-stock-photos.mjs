/**
 * Stock, inspection and despatch photographs from the company's
 * "Website Product Images" folder.
 *
 *   node scripts/import-stock-photos.mjs
 *   node scripts/build-image-sizes.mjs
 *
 * Photos on a grade page show that grade's stamp, tag or label, or come from the
 * folder named for the grade. Each is cropped to 4:3 around the marking, which also
 * drops the camera watermarks some phones add along the bottom edge.
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "C:/Users/ADMIN/OneDrive/Documents/Website Product Images";
const OUT = "public/images/stock";

const PLATE = "plates/TI Gr. 2, Shaanxi, Feb25";
const MONEL = "NIPPON MONEL 400 PLATE, May 2023";

/** [source, output name, { turn, x, y, zoom }]: x and y are the centre of the crop, 0 to 1. */
const PHOTOS = [
  ["625 Bars/IMG_20210107_182240.jpg", "inconel-625-round-bars-mill-tag"],
  ["625 Bars/IMG_20210107_172733.jpg", "inconel-625-round-bar-ends"],
  ["625 Bars/IMG-20210107-WA0041.jpg", "inconel-625-round-bars-15mm", { x: 0.36 }],
  ["718 bars/718 Bar -1 - Ramani Steel House .jpeg", "inconel-718-round-bar-101mm", { y: 0.58 }],
  ["718 bars/WhatsApp Image 2022-04-27 at 11.24.06 (2).jpeg", "inconel-718-round-bars-crated", { y: 0.68 }],
  ["718 bars/WhatsApp Image 2022-04-27 at 11.48.57 (1).jpeg", "inconel-718-round-bar-ends", { y: 0.42 }],
  ["Nickel Alloy plate/C276, 825/WhatsApp Image 2022-04-28 at 13.30.13.jpeg", "hastelloy-c276-plate-mill-stamp"],
  ["C276/IMG-20191009-WA0102.jpg", "hastelloy-c276-plates-on-pallets", { x: 0.42 }],
  ["Hastelloy, Haynes C22/WhatsApp Image 2022-04-28 at 12.47.21.jpeg", "hastelloy-c22-plate-mill-stamp", { y: 0.56 }],
  ["Hastelloy, Haynes C22/WhatsApp Image 2022-04-28 at 12.55.58.jpeg", "hastelloy-c22-plate-thickness-check", { y: 0.33 }],
  ["plates/WhatsApp Image 2026-08-29 at 15.19.22.jpeg", "incoloy-825-plate-nippon-steel", { turn: 270 }],
  ["plates/WhatsApp Image 2026-08-29 at 16.39.57.jpeg", "incoloy-825-plate-edges", { y: 0.6 }],
  ["Alloy 800HT Plate, Ramani Steel House India.jpeg", "incoloy-800ht-plate-nippon-steel", { turn: 270, x: 0.45, zoom: 0.86 }],
  [`${MONEL}/WhatsApp Image 2023-05-07 at 11.37.56 (2).jpeg`, "monel-400-plate-nippon-steel", { turn: 270 }],
  ["WhatsApp Image 2026-01-02 at 18.45.30 (2).jpeg", "nickel-201-sheet-mill-stamp", { turn: 180 }],
  ["Round Bar/DSC_6843.JPG", "titanium-grade-23-round-bar-marking", { x: 0.57 }],
  ["Round Bar/DSC_6842.JPG", "titanium-ti6al4v-eli-round-bar", { x: 0.34, y: 0.66, zoom: 0.78 }],
  ["Round Bar/Super Duplex Bars 2.jpg", "super-duplex-32760-round-bar"],
  [`${PLATE}/WhatsApp Image 2025-01-20 at 06.31.41 (1).jpeg`, "titanium-grade-2-plate-marking", { x: 0.46 }],
  [`${PLATE}/WhatsApp Image 2025-02-28 at 10.38.44 (2).jpeg`, "titanium-plates-stacked-edges", { y: 0.27 }],
  ["16MM X 1500MM X 6000MM.jpeg", "titanium-plate-16mm-xrf-check", { y: 0.52 }],
  ["Titanium Loading Photos/Titanium Sheet from Japan.jpg", "titanium-sheet-crates-from-japan", { x: 0.62 }],
  ["Titanium Loading Photos/12809_02.jpg", "titanium-sheet-crate-label", { x: 0.45 }],
  ["WhatsApp Image 2023-04-26 at 09.32.20.jpeg", "plate-thickness-micrometer"],
  ["Round Bar/Titanium Round bar/WhatsApp Image 2026-04-20 at 14.48.06 (2).jpeg", "round-bar-xrf-check", { y: 0.42 }],
  ["NICKEL ALLOY PLATE AT PORT, IN INDIA.jpeg", "nickel-alloy-plate-at-port", { y: 0.58 }],
  ["E260223542_001_Tablet-i2qchy-01.jpg", "crates-loading-on-truck"],
  ["Titanium (2).jpeg", "sheet-pallets-at-container"],
  ["WhatsApp Image 2023-02-15 at 11.11.39.jpeg", "coils-on-trailer"],
];

await mkdir(OUT, { recursive: true });
for (const [source, name, at = {}] of PHOTOS) {
  const file = `${SRC}/${source}`;
  if (!existsSync(file)) {
    console.log("skipped (source not found)", file);
    continue;
  }
  const { turn = 0, x = 0.5, y = 0.5, zoom = 1 } = at;
  let upright = await sharp(file).rotate().toBuffer();
  if (turn) upright = await sharp(upright).rotate(turn).toBuffer();
  const { width, height } = await sharp(upright).metadata();
  const w = Math.floor(Math.min(width, (height * 4) / 3) * zoom);
  const h = Math.floor((w * 3) / 4);
  const clamp = (v, max) => Math.max(0, Math.min(Math.round(v), max));
  const box = { left: clamp(x * width - w / 2, width - w), top: clamp(y * height - h / 2, height - h), width: w, height: h };
  for (const [suffix, size, quality] of [["", 1200, 76], ["-sm", 600, 66]]) {
    await sharp(upright)
      .extract(box)
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toFile(`${OUT}/${name}${suffix}.webp`);
  }
  console.log("wrote", name);
}
