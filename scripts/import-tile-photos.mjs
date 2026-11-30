/**
 * Photographs for the two home-page range tiles that have none of our own:
 * 6Mo stainless steel and special (heat-resistant) stainless steel.
 *
 *   node scripts/import-tile-photos.mjs
 *
 * Neither family has a photograph in the company's folders, so these two are free
 * stock photographs from Pexels (https://www.pexels.com/license/: free for
 * commercial use, no attribution required; credits are kept here regardless):
 *
 *   6mo-stainless      "Industrial H2O Plant with Large Pipes at Sunset"
 *                      https://www.pexels.com/photo/industrial-h2o-plant-with-large-pipes-at-sunset-35900949/
 *                      Large-bore silver pipework: the seawater and high-chloride
 *                      process duty 6Mo is chosen for.
 *   special-stainless  "Glowing Metal in Industrial Furnace Interior", roselino rocha
 *                      https://www.pexels.com/photo/glowing-metal-in-industrial-furnace-interior-38406567/
 *                      Furnace heat: the furnace and kiln duty special grades are
 *                      chosen for.
 *
 * They show the setting, not our material, so the site labels both "Illustrative
 * image". A photograph of our own stock replaces either by dropping a file into the
 * list below.
 */

import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const OUT = "public/images/range";
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

/** crop fractions: [left, top, width, height] of the full frame, then cut to 4:3 */
const JOBS = [
  { slug: "6mo-stainless", url: pexels(35900949), crop: [0, 0.04, 1, 0.6] },
  { slug: "special-stainless", url: pexels(38406567), crop: [0.05, 0, 0.9, 1] },
];

await mkdir(OUT, { recursive: true });

for (const job of JOBS) {
  const response = await fetch(job.url);
  if (!response.ok) throw new Error(`${job.slug}: HTTP ${response.status}`);
  const input = Buffer.from(await response.arrayBuffer());
  const { width: W, height: H } = await sharp(input).metadata();

  const [fl, ft, fw, fh] = job.crop;
  let w = Math.round(W * fw);
  let h = Math.round(H * fh);
  if (w / h > 4 / 3) w = Math.round((h * 4) / 3); else h = Math.round((w * 3) / 4);
  const left = Math.min(W - w, Math.round(W * fl + (W * fw - w) / 2));
  const top = Math.min(H - h, Math.round(H * ft + (H * fh - h) / 2));

  const make = (width) =>
    sharp(input)
      .extract({ left, top, width: w, height: h })
      .resize({ width, height: Math.round((width * 3) / 4) })
      .modulate({ saturation: 1.04 })
      .sharpen({ sigma: 0.8, m1: 0.7, m2: 2 });

  const full = await make(1200).webp({ quality: 78 }).toFile(`${OUT}/${job.slug}.webp`);
  const small = await make(640).webp({ quality: 74 }).toFile(`${OUT}/${job.slug}-sm.webp`);
  console.log(`${job.slug}: ${W}x${H} -> ${full.width}x${full.height}, ${(full.size / 1024) | 0} KB (small ${(small.size / 1024) | 0} KB)`);
}
