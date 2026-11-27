/**
 * Photographs from the company brochure, for the industry cards and a few
 * product tiles.
 *
 *   node scripts/import-brochure-photos.mjs
 *
 * Source: "Ramani Steel House - Brochure.pdf" (Z:/Powder Data/Marketing/Brochure/
 * RSH/Brochure). The images are pulled straight out of the PDF, in page order, then
 * cropped to 4:3, lightly sharpened and written as WebP.
 *
 * THESE ARE NOT PHOTOGRAPHS OF OUR STOCK. They are the stock imagery the brochure
 * itself uses (an aircraft hangar, a refinery, an operating theatre, a car line).
 * The site therefore labels each one "Illustrative image", and no caption claims
 * the picture shows material we supplied. Whether the licence for the brochure
 * covers use on a website is for the company to confirm.
 *
 * Index = order of appearance among the PDF's embedded images (1-based).
 */

import { mkdir, readFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import sharp from "sharp";

const PDF = "Z:/Powder Data/Marketing/Brochure/RSH/Brochure/Ramani Steel House - Brochure.pdf";

/** Embedded images, in file order. DCT streams are JPEG; Flate streams are raw pixels. */
async function extractImages(path) {
  const buf = await readFile(path);
  const text = buf.toString("latin1");
  const images = [];
  const re = /<<([^>]*?\/Subtype\s*\/Image[^>]*?)>>\s*stream\r?\n/g;
  let m;
  while ((m = re.exec(text))) {
    const dict = m[1];
    const start = m.index + m[0].length;
    const len = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dict);
    const end = len ? start + Number(len[1]) : text.indexOf("endstream", start);
    const data = buf.subarray(start, end);
    const width = Number(/\/Width\s+(\d+)/.exec(dict)?.[1]);
    const height = Number(/\/Height\s+(\d+)/.exec(dict)?.[1]);
    const filter = /\/Filter\s*\[?\s*\/(\w+)/.exec(dict)?.[1];
    if (filter === "DCTDecode") {
      images.push({ width, height, input: data });
    } else if (filter === "FlateDecode") {
      const raw = inflateSync(data);
      const channels = raw.length / (width * height);
      if (Number.isInteger(channels) && channels >= 1 && channels <= 4) {
        images.push({ width, height, input: raw, raw: { width, height, channels } });
      } else images.push(null);
    } else images.push(null);
  }
  return images;
}

/** index (1-based), where it goes, and a crop as fractions of the frame (left, top, width, height). */
const JOBS = [
  // Industries
  { n: 8, out: "industries/aerospace", crop: [0, 0, 1, 1], scale: 1.5 },
  { n: 9, out: "industries/oil-and-gas", crop: [0.1, 0, 0.8, 1] },
  { n: 15, out: "industries/chemical", crop: [0.06, 0, 0.88, 1] },
  { n: 10, out: "industries/medical", crop: [0.08, 0, 0.92, 1] },
  { n: 11, out: "industries/automobile", crop: [0.2, 0, 0.6, 1], scale: 1.3 },
  { n: 13, out: "industries/ev-battery", crop: [0, 0, 1, 1] },
  { n: 12, out: "industries/construction", crop: [0, 0, 0.9, 1] },
  { n: 14, out: "industries/electrical", crop: [0.05, 0, 0.9, 1] },
  // Product tiles where the picture is generic
  { n: 1, out: "range/brochure-bars", crop: [0.05, 0, 0.9, 1] },
  { n: 4, out: "range/brochure-coils", crop: [0.1, 0, 0.8, 1] },
  { n: 3, out: "range/brochure-strip", crop: [0.12, 0, 0.88, 1] },
  // Processing
  { n: 5, out: "processing/slitting", crop: [0, 0, 1, 1], ratio: 3 / 2 },
  { n: 7, out: "processing/laser-cutting", crop: [0, 0, 1, 1], ratio: 3 / 2 },
];

const images = await extractImages(PDF);
console.log(`${images.length} embedded images found`);
for (const dir of ["industries", "range", "processing"]) await mkdir(`public/images/${dir}`, { recursive: true });

for (const job of JOBS) {
  const img = images[job.n - 1];
  if (!img) throw new Error(`image ${job.n} could not be read`);
  const ratio = job.ratio ?? 4 / 3;
  const [fl, ft, fw, fh] = job.crop;
  // Largest region of the chosen shape that fits inside the fractional crop.
  let w = Math.round(img.width * fw);
  let h = Math.round(img.height * fh);
  if (w / h > ratio) w = Math.round(h * ratio); else h = Math.round(w / ratio);
  const left = Math.min(img.width - w, Math.round(img.width * fl + (img.width * fw - w) / 2));
  const top = Math.min(img.height - h, Math.round(img.height * ft + (img.height * fh - h) / 2));

  const make = (width) =>
    sharp(img.input, img.raw ? { raw: img.raw } : undefined)
      .extract({ left, top, width: w, height: h })
      .resize({ width, height: Math.round(width / ratio) })
      .sharpen({ sigma: 0.8, m1: 0.7, m2: 2 });

  const fullWidth = Math.min(1200, Math.round(w * (job.scale ?? 1)));
  const full = await make(fullWidth).webp({ quality: 80 }).toFile(`public/images/${job.out}.webp`);
  const small = await make(Math.min(640, fullWidth)).webp({ quality: 76 }).toFile(`public/images/${job.out}-sm.webp`);
  console.log(`${job.out}: ${full.width}x${full.height} ${(full.size / 1024) | 0} KB (small ${small.width}px, ${(small.size / 1024) | 0} KB)`);
}
