/**
 * Nickel strip and busbar photographs from the company's strip catalogue
 * (the Nickel-Busbar-Web repository, checked out next to this one). All carry the
 * Ramani Steel House watermark only.
 *
 *   node scripts/import-strip-photos.mjs
 *   node scripts/build-image-sizes.mjs
 *
 * The catalogue reuses one photograph across several listings, so each picture is
 * taken once and described by what it shows.
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const SRC = "../Nickel-Busbar-Web/public/img/products";
const OUT = "public/images/strip";

/** [source, output name, vertical centre of the 4:3 crop, 0 to 1] */
const PHOTOS = [
  ["ni-32650-2p-h-type-nickel-strip", "h-type-nickel-strip-coil"],
  ["ni-18650-2p-h-type-nickel-strip", "nickel-strip-18650-2p-h-type"],
  ["ni-18650-2p-zig-zag-no-fuse-type-nickel-strip", "nickel-strip-18650-2p-zig-zag", 0.45],
  ["ni-18650-3p-h-type-nickel-strip", "nickel-strip-18650-3p-h-type-coils"],
  ["ni-18650-4p-h-type-nickel-strip", "nickel-strip-18650-4p-h-type-coils"],
  ["ni-21700-2p-h-type-nickel-strip-v3", "nickel-strip-21700-2p-h-type"],
  ["ni-21700-4p-h-type-nickel-strip", "nickel-strip-21700-4p-h-type"],
  ["ni-fuse-type-21700-2p-h-double-nickel-strip", "fuse-type-nickel-strip-21700"],
  ["ni-fuse-type-18650-h-type-honeycomb-2p-nickel-strip", "honeycomb-fuse-nickel-strip"],
  ["ni-custom-customizable-nickel-strip", "custom-nickel-strip-ring", 0.55],
  ["ni-custom-nickel-strip", "custom-nickel-strip-roll"],
  ["plain-nickel-strips", "plain-nickel-strip-coils"],
  ["copper-busbar", "copper-busbar-punched-set", 0],
];

await mkdir(OUT, { recursive: true });
for (const [source, name, y = 0.5] of PHOTOS) {
  const file = `${SRC}/${source}.webp`;
  if (!existsSync(file)) {
    console.log("skipped (source not found)", file);
    continue;
  }
  const { width, height } = await sharp(file).metadata();
  const w = Math.min(width, Math.floor((height * 4) / 3));
  const h = Math.floor((w * 3) / 4);
  const box = {
    left: Math.floor((width - w) / 2),
    top: Math.max(0, Math.min(Math.round(y * height - h / 2), height - h)),
    width: w,
    height: h,
  };
  for (const [suffix, size, quality] of [["", 900, 74], ["-sm", 600, 64]]) {
    await sharp(file)
      .extract(box)
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toFile(`${OUT}/${name}${suffix}.webp`);
  }
  console.log("wrote", name);
}
