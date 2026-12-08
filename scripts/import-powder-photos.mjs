/**
 * Import of the Ramani Steel House powder pack photographs.
 *
 *   node scripts/import-powder-photos.mjs
 *
 * Real photographs of our own labelled packs, so the product pages show stock
 * instead of a styled image. Each is exported whole at up to 1600 px, with an
 * 1100 px copy for small screens; a label close-up may be cropped to the label.
 *
 * Deliberately NOT imported:
 *  - Anything under "Aurico" or "Saveer" (sister company and supplier labels), and
 *    the Ti64 "Ramani" group shots, which still show a MatrixNano label on one bottle.
 *    Only RSH-labelled or unbranded images may appear on ramanisteel.com.
 *  - "inconel 625/" — video only.
 *  - "Fe Alloy Powder/" — staff are visible in every shot.
 *  - MOV files — video is not used on the site.
 *  - "SS316L/Product Photoshoot/": the pail is dented and its label creased. The site
 *    shows the company's own illustrations instead (ss316l-powder-pail-*).
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Powder Data/images/RSH/Original Product Image";
const OUT = "public/images/grades";

/** [source file, output name, optional crop after rotation]. Names are descriptive: image search reads them. */
const PHOTOS = [
  ["CoCrMo and Titanium/Titanium/IMG_7819.jpeg", "ti64-powder-5kg-pack-front-label"],
  ["CoCrMo and Titanium/Titanium/IMG_7818.jpeg", "ti64-powder-5kg-pack-label-close"],
  ["CoCrMo and Titanium/Titanium/IMG_7820.jpeg", "ti64-powder-5kg-pack-warning-label"],
  ["CoCrMo and Titanium/CoCrMo/IMG_7824.jpeg", "cocrmo-powder-5kg-bottle-front"],
  ["CoCrMo and Titanium/CoCrMo/IMG_7827.jpeg", "cocrmo-powder-three-5kg-bottles"],
  ["CoCrMo and Titanium/CoCrMo/IMG_7822.jpeg", "cocrmo-powder-5kg-bottle-warning-label"],
  ["Inconel 718/Ramani/Final Image.jpg", "inconel-718-powder-10kg-pack-front"],
  ["Inconel 718/Ramani/IMG_9079_Ramani.jpg", "inconel-718-powder-10kg-pack-label-close", { left: 0, top: 880, width: 3024, height: 2268 }],
];

await mkdir(OUT, { recursive: true });
for (const [source, name, crop] of PHOTOS) {
  const file = `${SRC}/${source}`;
  if (!existsSync(file)) {
    console.log("skipped (source not found)", file);
    continue;
  }
  for (const [suffix, box, quality] of [["", 1600, 84], ["-sm", 1100, 82]]) {
    const upright = await sharp(file).rotate().toBuffer();
    const frame = crop ? sharp(upright).extract(crop) : sharp(upright);
    await frame
      .resize({ width: box, height: box, fit: "inside", withoutEnlargement: true })
      .sharpen({ sigma: 0.6 })
      .webp({ quality })
      .toFile(`${OUT}/${name}${suffix}.webp`);
  }
  const meta = await sharp(`${OUT}/${name}.webp`).metadata();
  console.log("wrote", name, `${meta.width}x${meta.height}`);
}
