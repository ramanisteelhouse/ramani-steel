/**
 * Import of company site photographs: the shop front, the stock racks, and nickel
 * strip coils.
 *
 *   node scripts/import-site-photos.mjs
 *
 * All three are our own photographs. The shop-front sign shows the company name,
 * address and GSTIN, which match the registered details. Nothing here shows
 * people. Writes public/images/site/<name>.webp and <name>-sm.webp.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Photos - Stock, Infra";
const OUT = "public/images/site";

const PHOTOS = {
  storefront: `${SRC}/RSH & Warehouse/RSH front.jpg`,
  racks: `${SRC}/RSH & Warehouse/warehouse 2.jpg`,
  "nickel-strip-coils": `${SRC}/Others/Nickel Strip with Watermark.jpg`,
};

await mkdir(OUT, { recursive: true });
for (const [name, file] of Object.entries(PHOTOS)) {
  for (const [suffix, width] of [["", 1200], ["-sm", 600]]) {
    await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`${OUT}/${name}${suffix}.webp`);
  }
  console.log("wrote", name);
}
