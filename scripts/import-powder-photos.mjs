/**
 * Import of the Ramani Steel House powder packaging photographs.
 *
 *   node scripts/import-powder-photos.mjs
 *
 * These are real photographs of our own labelled 5 kg containers — CoCrMo and
 * Ti-6Al-4V — so the product pages can show stock instead of a styled image.
 *
 * Deliberately NOT imported:
 *  - "inconel 625/" — the bottles carry the Aurico label, the sister company's
 *    brand. Only RSH-labelled or unbranded images may appear on ramanisteel.com
 *    (see the note at the top of import-assets.mjs).
 *  - "SS316L/" — 25 kg pails, not the 5 kg bottles the powder pages show; removed
 *    at the owner's direction.
 *  - "CoCrMo/IMG_9283" — a person is visible behind the bottle.
 *  - MOV files — video is not used on the site.
 *
 * HEIC files are not read by sharp's prebuilt binaries. The two HEIC shots used here
 * (Titanium/IMG_9292 and IMG_9293) were converted to JPEG with Windows' HEIF image
 * extension into %TEMP%/heic-all, named <folder>__<name>.jpg; a source that cannot be
 * found is skipped, and the WebP already in public/ is kept.
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "Z:/Metal Powder Data/images/RSH/Original Product Image";
const OUT = "public/images/grades";
const HEIC = `${process.env.TEMP}/heic-all`;

/** slug -> source files, hero first. */
const PHOTOS = {
  "powder-cocrmo": [
    `${SRC}/CoCrMo and Titanium/IMG_7836.jpeg`, // three bottles
    `${SRC}/CoCrMo and Titanium/CoCrMo/IMG_7823.jpeg`, // single bottle, front label
    `${SRC}/CoCrMo and Titanium/CoCrMo/IMG_7822.jpeg`, // back label with the warning and 5 kg
    `${HEIC}/CoCrMo__IMG_9286.jpg`, // back label, 5 kg, upright
  ],
  "powder-ti64": [
    `${SRC}/CoCrMo and Titanium/Titanium/IMG_7819.jpeg`, // front label
    `${SRC}/CoCrMo and Titanium/Titanium/IMG_7820.jpeg`, // back label with the warning and 5 kg
    `${HEIC}/Titanium__IMG_9292.jpg`, // front label, level and well lit
    `${HEIC}/Titanium__IMG_9293.jpg`, // 5 kg container, back label and handle
  ],
};

/**
 * Output names, in the same order as PHOTOS. Descriptive rather than numbered,
 * because image search reads the file name. src/lib/images.ts refers to them by
 * these names, and the image order there (Ti64's clean front label first) is the
 * display order, not this one.
 */
const FILE_NAMES = {
  "powder-cocrmo": [
    "cocrmo-53-15-cobalt-chrome-powder-three-5kg-bottles",
    "cocrmo-53-15-cobalt-chrome-powder-5kg-bottle-front-label",
    "cocrmo-53-15-cobalt-chrome-powder-bottle-back-label",
    "cocrmo-53-15-cobalt-chrome-powder-bottle-qr-label",
  ],
  "powder-ti64": [
    "ti64-53-15-titanium-alloy-powder-container-label",
    "ti64-53-15-titanium-alloy-powder-container-back-label",
    "ti64-53-15-titanium-alloy-powder-5kg-container",
    "ti64-53-15-titanium-alloy-powder-5kg-container-handle",
  ],
};

await mkdir(OUT, { recursive: true });
for (const [slug, files] of Object.entries(PHOTOS)) {
  for (const [i, file] of files.entries()) {
    if (!existsSync(file)) {
      console.log("skipped (source not found)", file);
      continue;
    }
    const base = `${OUT}/${FILE_NAMES[slug][i]}`;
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
