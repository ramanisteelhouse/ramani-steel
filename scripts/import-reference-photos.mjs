/**
 * Premium photographs taken from the group's other website, auricoalloys.com, for
 * the home page hero slider, the product-forms tiles and the processing tiles.
 *
 *   node scripts/import-reference-photos.mjs
 *
 * Downloaded from https://auricoalloys.com/images/auricoalloys/home/ and converted
 * to WebP. These are the stock photographs that site uses, not photographs of our
 * material, so every use on this site is labelled "Illustrative image" and no
 * caption claims they show stock we hold. Whether the licence extends to this
 * site is for the company to confirm.
 *
 * Only images with no company branding are taken. Two of that site's
 * product-range pictures (pure nickel strip, busbar) carry the "AURICO ALLOYS LLP"
 * watermark and are deliberately not used. The industry pictures there are only
 * 255 - 300 px wide, so the brochure's larger ones are used for industries instead.
 */

import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const BASE = "https://auricoalloys.com/images/auricoalloys/home/";
const OUT = "public/images";

/** [remote file, output name, width to write, quality] */
const JOBS = [
  // Hero slider: 1600 x 750, with a 800 px copy for phones
  ["slider11.jpg", "hero/coils", 1600, 74],
  ["slider12.jpg", "hero/round-bar", 1600, 74],
  ["slider13.jpg", "hero/sheets", 1600, 74],
  ["slider14.jpg", "hero/wire", 1600, 74],
  // Product forms: 360 x 360
  ["product-form/sheets1.jpg", "forms/sheets", 360, 78],
  ["product-form/coils.jpg", "forms/coils", 360, 78],
  ["product-form/strip-coil.jpg", "forms/precision-strip-coils", 360, 78],
  ["product-form/round-bar.jpg", "forms/round-bar", 360, 78],
  ["product-form/flat-bar.jpg", "forms/flat-bar", 360, 78],
  ["product-form/pipe.jpg", "forms/pipe", 360, 78],
  ["product-form/tubes.jpg", "forms/tubes", 360, 78],
  ["product-form/wires1.jpg", "forms/wires", 360, 78],
  // Processing: 848 x 424
  ["shearing.jpg", "processing/shearing", 848, 78],
  ["slitting.jpg", "processing/slitting", 848, 78],
  ["laser.jpg", "processing/laser-cutting", 848, 78],
  ["water.jpg", "processing/waterjet-cutting", 848, 78],
];

for (const dir of ["hero", "forms", "processing"]) await mkdir(`${OUT}/${dir}`, { recursive: true });

for (const [file, name, width, quality] of JOBS) {
  const response = await fetch(BASE + file);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  const input = Buffer.from(await response.arrayBuffer());
  const meta = await sharp(input).metadata();
  const w = Math.min(width, meta.width);
  const full = await sharp(input).resize({ width: w }).sharpen({ sigma: 0.6 }).webp({ quality }).toFile(`${OUT}/${name}.webp`);
  // Every image has a "-sm" copy: the static-export image loader hands it to phones.
  const smallWidth = name.startsWith("hero/") ? 800 : Math.min(w, 600);
  const small = await sharp(input).resize({ width: smallWidth }).sharpen({ sigma: 0.6 }).webp({ quality: Math.max(quality - 4, 70) }).toFile(`${OUT}/${name}-sm.webp`);
  const note = `, small ${small.width}px ${(small.size / 1024) | 0} KB`;
  console.log(`${name}: ${meta.width}x${meta.height} -> ${full.width}x${full.height}, ${(full.size / 1024) | 0} KB${note}`);
}
