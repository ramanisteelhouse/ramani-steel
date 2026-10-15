/**
 * Import of the Ramani Steel House powder packaging photographs.
 *
 *   node scripts/import-powder-photos.mjs
 *
 * These are real photographs of our own labelled containers — SS316L in 25 kg
 * pails, CoCrMo and Ti-6Al-4V in 5 kg bottles — so the product pages can show
 * stock instead of a styled image.
 *
 * Deliberately NOT imported:
 *  - "inconel 625/" — the bottles carry the Aurico label, the sister company's
 *    brand. Only RSH-labelled or unbranded images may appear on ramanisteel.com
 *    (see the note at the top of import-assets.mjs).
 *  - "SS316L/Product Photoshoot/" — composited studio renders, not photographs.
 *  - HEIC and MOV files — the JPEG set covers every pack shown, and video is not
 *    used on the site.
 *
 * Only JPEGs are read, so the script needs nothing beyond sharp.
 */
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Metal Powder Data/images/RSH/Original Product Image";
const OUT = "public/images/grades";

/** slug -> source files, hero first. */
const PHOTOS = {
  "powder-ss316l": [
    `${SRC}/SS316L/IMG_7840.jpeg`, // two pails, front labels
    `${SRC}/SS316L/IMG_7841.jpeg`, // back label with the warning and 25 kg
    `${SRC}/SS316L/IMG_7845.jpeg`, // close view of the front label
  ],
  "powder-cocrmo": [
    `${SRC}/CoCrMo and Titanium/IMG_7836.jpeg`, // three bottles
    `${SRC}/CoCrMo and Titanium/CoCrMo/IMG_7823.jpeg`, // single bottle, front label
    `${SRC}/CoCrMo and Titanium/CoCrMo/IMG_7822.jpeg`, // back label with the warning and 5 kg
  ],
  "powder-ti64": [
    `${SRC}/CoCrMo and Titanium/Titanium/IMG_7819.jpeg`, // front label
    `${SRC}/CoCrMo and Titanium/Titanium/IMG_7820.jpeg`, // back label with the warning and 5 kg
  ],
};

await mkdir(OUT, { recursive: true });
for (const [slug, files] of Object.entries(PHOTOS)) {
  for (const [i, file] of files.entries()) {
    const base = `${OUT}/${slug}-${i + 1}`;
    for (const [suffix, width] of [["", 1200], ["-sm", 600]]) {
      await sharp(file)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(`${base}${suffix}.webp`);
    }
    console.log("wrote", base);
  }
}
