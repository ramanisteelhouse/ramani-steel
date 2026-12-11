/**
 * Writes src/lib/image-sizes.json: the pixel width and height of every webp under
 * public/images, keyed by served path.
 *
 *   node scripts/build-image-sizes.mjs
 *
 * Run it after adding or replacing images (scripts/import-assets.mjs). The site
 * reads the table to give each <img> real width and height attributes, so the
 * browser reserves the space before the image loads. The file is committed so the
 * build never needs to read image headers.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const imagesDir = join(root, "public", "images");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".webp")) out.push(full);
  }
  return out;
}

const sizes = {};
for (const file of walk(imagesDir).sort()) {
  const { width, height } = await sharp(file).metadata();
  const served = "/" + relative(join(root, "public"), file).split(sep).join("/");
  sizes[served] = [width, height];
}

const target = join(root, "src", "lib", "image-sizes.json");
writeFileSync(target, JSON.stringify(sizes, null, 1) + "\n");
console.log(`wrote ${Object.keys(sizes).length} sizes to src/lib/image-sizes.json`);
