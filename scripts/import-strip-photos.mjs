/**
 * One photograph for each nickel strip page, each a different design.
 *
 *   node scripts/import-strip-photos.mjs
 *
 * Sources are RSH-watermarked photographs in the company's "Nickel Strips +
 * Busbar" folder. The folders marked NDA hold customer designs and are never
 * used. No photograph here is one that nickelbusbar.com shows.
 *
 * public/images/strip/copper-busbar-punched-set.webp was imported earlier and is
 * not rebuilt by this script.
 */

import sharp from "sharp";

const ROOT = "Z:/Photos - Stock, Infra/Product-wise Photos/Nickel & Nickel Alloys/Nickel Strips + Busbar/";
const FUSED = "Nickel Busbars/Fused Busbars/Fused Busbars - RSH watermark/";
const OUT = "public/images/strip";

const JOBS = [
  { name: "fused-3p-nickel-strip-18650", file: FUSED + "Fuse type 18650 3P (1).jpg" },
  { name: "fused-nickel-strip-coil-21700", file: "Nickel Busbars/New Photos/21700  Nickel Strip H type fuse/H Type 21700 CD 22.5 mm X 40 mm.jpg" },
  { name: "h-type-4p-nickel-strip-coil", file: "H-Type Strips - RSH watermarked/H Type 4P (2).jpg" },
  { name: "h-type-nickel-strip-coils-2p-3p", file: "H-Type Strips - RSH watermarked/H Type 2P &  3P.jpg" },
  { name: "honeycomb-fused-nickel-plate", file: FUSED + "Zig Zag/2.jpg" },
  { name: "fused-4p-nickel-interconnect-plates", file: FUSED + "Fuse Type 4P - (2).jpg" },
];

for (const job of JOBS) {
  const input = sharp(ROOT + job.file).rotate();
  const make = (width) =>
    input.clone().resize({ width, height: (width * 3) / 4, fit: "cover" }).sharpen({ sigma: 0.6 });
  const full = await make(1000).webp({ quality: 66 }).toFile(`${OUT}/${job.name}.webp`);
  const small = await make(600).webp({ quality: 62 }).toFile(`${OUT}/${job.name}-sm.webp`);
  console.log(`${job.name}: ${(full.size / 1024) | 0} KB, small ${(small.size / 1024) | 0} KB`);
}
