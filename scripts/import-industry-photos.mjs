/**
 * Photographs for the pharmaceutical industry card and page, which the company
 * brochure has none for.
 *
 *   node scripts/import-industry-photos.mjs
 *
 * Free stock photographs from Pexels (https://www.pexels.com/license/: free for
 * commercial use, no attribution required; credits are kept here regardless):
 *
 *   pharmaceutical         Sterile filling line in a pharmaceutical cleanroom,
 *                          Elements Interactive
 *                          https://www.pexels.com/photo/38688812/
 *   pharmaceutical-plant   Stainless process vessel and sanitary pipework
 *                          https://www.pexels.com/photo/33514501/
 *
 * They show the industry, not our material or a customer's plant, so the site
 * labels them "Illustrative image".
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const OUT = "public/images/industries";
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

const JOBS = [
  { slug: "pharmaceutical", url: pexels(38688812) },
  { slug: "pharmaceutical-plant", url: pexels(33514501) },
];

await mkdir(OUT, { recursive: true });

for (const job of JOBS) {
  const response = await fetch(job.url);
  if (!response.ok) throw new Error(`${job.slug}: HTTP ${response.status}`);
  const input = Buffer.from(await response.arrayBuffer());
  const make = (width) =>
    sharp(input)
      .resize({ width, height: (width * 3) / 4, fit: "cover", position: "centre" })
      .sharpen({ sigma: 0.6 });

  const full = await make(1200).webp({ quality: 76 }).toFile(`${OUT}/${job.slug}.webp`);
  const small = await make(640).webp({ quality: 72 }).toFile(`${OUT}/${job.slug}-sm.webp`);
  console.log(`${job.slug}: ${full.width}x${full.height}, ${(full.size / 1024) | 0} KB (small ${(small.size / 1024) | 0} KB)`);
}
