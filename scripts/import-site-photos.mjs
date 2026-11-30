/**
 * Import of the company site photograph of nickel strip coils.
 *
 *   node scripts/import-site-photos.mjs
 *
 * Writes public/images/site/<name>.webp and <name>-sm.webp.
 *
 * The shop front and the stock racks were imported here once and have been removed
 * from the website on purpose (no shop or premises photographs are shown), so they
 * are no longer in the list below.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Photos - Stock, Infra";
const OUT = "public/images/site";

const PHOTOS = {
  "nickel-strip-coils": `${SRC}/Others/Nickel Strip with Watermark.jpg`,
};

await mkdir(OUT, { recursive: true });
for (const [name, file] of Object.entries(PHOTOS)) {
  for (const [suffix, width] of [["", 1200], ["-sm", 600]]) {
    await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${OUT}/${name}${suffix}.webp`);
  }
  console.log("wrote", name);
}
