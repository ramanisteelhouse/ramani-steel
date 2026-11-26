/**
 * Client-visit photographs for the home page.
 *
 *   node scripts/import-visit-photos.mjs
 *
 * Source: Z:/Photos - Stock, Infra/Client Visit. That folder holds about sixty
 * shots from the Nippon Steel Stainless Corporation (NSSC) visits. Most of them
 * cannot be used: the Aurico Alloys logo wall (the sister company) is in frame in
 * many, and only RSH-labelled or unbranded photographs may appear on this site.
 *
 * The two used:
 *
 *  - "NSSC visit - RSH.jpg" (3729 x 2829, the RSH-labelled original). The 50th
 *    anniversary plaque reads "Ramani Steel House - Stainless Steel, Nickel Alloys
 *    & Titanium Materials". The Aurico logo is partly visible on the far left of
 *    the full frame, behind two people, so the frame is cropped to start to the
 *    right of it. The crop is done here, from the original, not in CSS: a CSS
 *    crop would still ship the logo to the browser.
 *
 *  - "WhatsApp Image 2025-08-19 at 6.54.04 PM (1).jpeg" (4032 x 3024). Visitors in
 *    front of the stock racks, the "RSH" sign on the rack above them. No other
 *    company's branding in frame.
 *
 * Not used: any frame with the Aurico logo; low-resolution duplicates (the same
 * shots at 1280 px); group shots with nothing in them that says whose premises
 * they are.
 */

import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Photos - Stock, Infra/Client Visit";
const OUT = "public/images/visits";

await mkdir(OUT, { recursive: true });

/**
 * The plaque photograph, cropped to clear the logo.
 * Fractions of the 3729 x 2829 frame, measured on a 1400-px preview: the logo
 * ends at x = 270; the first person to keep starts at x = 345.
 */
const FRAME = { width: 3729, height: 2829 };
const PREVIEW = 1400;
const k = FRAME.width / PREVIEW;
const plaqueCrop = {
  left: Math.round(345 * k),
  top: Math.round(95 * k),
  width: FRAME.width - Math.round(345 * k),
  height: FRAME.height - Math.round(95 * k),
};

const jobs = [
  {
    name: "nssc-plaque-visit",
    file: "NSSC visit - RSH.jpg",
    extract: plaqueCrop,
  },
  {
    name: "stockroom-client-visit",
    file: "WhatsApp Image 2025-08-19 at 6.54.04 PM (1).jpeg",
  },
];

for (const job of jobs) {
  const base = () => {
    let img = sharp(`${SRC}/${job.file}`).rotate();
    if (job.extract) img = img.extract(job.extract);
    return img;
  };

  const full = await base().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${OUT}/${job.name}.webp`);
  const small = await base().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`${OUT}/${job.name}-sm.webp`);
  console.log(
    `${job.name}: ${full.width}x${full.height} ${(full.size / 1024) | 0} KB, small ${small.width}x${small.height} ${(small.size / 1024) | 0} KB`,
  );
}
