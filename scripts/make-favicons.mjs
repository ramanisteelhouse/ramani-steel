/**
 * The site icon set, drawn from the Ramani "R" mark.
 *
 *   node scripts/make-favicons.mjs
 *
 * Why this exists: the favicon shipped with the project was the framework's
 * placeholder (a black circle with a white triangle). Google shows the site icon
 * beside a result, so the placeholder is what searchers saw instead of the logo.
 *
 * The mark is cut out of the logo master (public/images/brand/logo-horizontal.svg,
 * the group with id "mark") and set on a white square with margin, because the icon
 * appears on white (search results) and on both light and dark browser tabs.
 *
 * Output, all in src/app so Next links them from <head> automatically:
 *   favicon.ico     16, 32, 48 and 96 px, PNG-encoded
 *   icon.png        512 px (Google asks for a multiple of 48 px; 48, 96, 192 and
 *                   512 are all served from these files)
 *   apple-icon.png  180 px, for iOS home screens
 */

import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("public/images/brand/logo-horizontal.svg", "utf8");
const defs = /<defs>[\s\S]*?<\/defs>/.exec(svg)[0];
const start = svg.indexOf('<g id="mark"');
const end = svg.indexOf('<g id="', start + 10);
const markOnly = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-19 -20 4598 969" width="4598" height="969">${defs}${svg.slice(start, end)}</svg>`;

// Render once at a size well above any icon, then trim to the mark's own edges.
const big = await sharp(Buffer.from(markOnly), { density: 72 }).png().toBuffer();
const mark = await sharp(big).trim({ threshold: 5 }).png().toBuffer();

/** The mark centred on a white square, `margin` of the side kept clear all round. */
async function square(size, margin = 0.16) {
  const inner = Math.round(size * (1 - margin * 2));
  const m = await sharp(mark).resize(inner, inner, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: "#ffffff" } })
    .composite([{ input: m, gravity: "centre" }])
    .png()
    .toBuffer();
}

// favicon.ico: PNG-encoded entries (supported by every current browser).
const sizes = [16, 32, 48, 96];
const pngs = await Promise.all(sizes.map((n) => square(n, n <= 32 ? 0.08 : 0.12)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + sizes.length * 16;
const entries = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e[0] = sizes[i] % 256;
  e[1] = sizes[i] % 256;
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += png.length;
  return e;
});
await writeFile("src/app/favicon.ico", Buffer.concat([header, ...entries, ...pngs]));

await writeFile("src/app/icon.png", await square(512));
await writeFile("src/app/apple-icon.png", await square(180, 0.14));
console.log("favicon.ico (16, 32, 48, 96), icon.png (512), apple-icon.png (180) written to src/app");
