/**
 * The photographs for the nickel strip pages: a lead photograph each, then the
 * designs gallery (strip-data.ts). No photograph is used on two pages.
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
const H = "H-Type Strips - RSH watermarked/";
const PLATE = H + "H type Busbars/H-Type/Nickel Busbar H Type With Watermark/Nickel Busbar H Type  4P";
const CD225 = "Nickel Busbars/New Photos/21700  Nickel Strip H type fuse/H Type 21700 CD 22.5 mm X 40 mm";
const OUT = "public/images/strip";

const JOBS = [
  { name: "fused-3p-nickel-strip-18650", file: FUSED + "Fuse type 18650 3P (1).jpg" },
  { name: "fused-nickel-strip-coil-21700", file: "Nickel Busbars/New Photos/21700  Nickel Strip H type fuse/H Type 21700 CD 22.5 mm X 40 mm.jpg" },
  { name: "h-type-4p-nickel-strip-coil", file: "H-Type Strips - RSH watermarked/H Type 4P (2).jpg" },
  { name: "h-type-nickel-strip-coils-2p-3p", file: "H-Type Strips - RSH watermarked/H Type 2P &  3P.jpg" },
  { name: "honeycomb-fused-nickel-plate", file: FUSED + "Zig Zag/2.jpg" },
  { name: "fused-4p-nickel-interconnect-plates", file: FUSED + "Fuse Type 4P - (2).jpg" },

  // Designs gallery. `crop` is a centred close-up, as a fraction of the photograph.
  { name: "nickel-strip-18650-2p-h-type", file: H + "H-Type Busbar (5).png" },
  { name: "nickel-strip-18650-3p-h-type", file: H + "H Type  3P.jpg" },
  { name: "nickel-strip-18650-4p-h-type", file: H + "H Type 4P.jpg" },
  { name: "nickel-strip-18650-2p-zig-zag", file: "Nickel Busbars/Nickel strip Non Fuse/Zig Zag non fuse watermark RSH/Ni 18650 2P 19.0mm CD Zig Zag No Fuse Type Watermark (4).png" },
  { name: "nickel-strip-18650-2p-double-fuse-coil", file: "Nickel Busbars/New Photos/With Watermark/18650 2P/18650 2P DOUBLE FUSE TYPE (4).jpg" },
  { name: "nickel-strip-18650-2p-fuse-coil", file: FUSED + "Fuse Type Nickel Strip 18650 (3).jpg" },
  { name: "nickel-strip-21700-2p-h-type", file: H + "H-Type Busbar (3).png" },
  { name: "nickel-strip-21700-4p-h-type", file: FUSED + "Fuse Type 4P.jpg" },
  { name: "nickel-strip-21700-2p-fuse", file: CD225 + " (5).jpg" },
  { name: "nickel-strip-21700-2p-fuse-angled", file: CD225 + " (6).jpg" },
  { name: "h-type-nickel-strip-2p-coils", file: H + "H Type 2P (2).jpg" },
  { name: "h-type-nickel-strip-3p-coil", file: H + "H Type 3P (4).jpg" },
  { name: "h-type-nickel-strip-2p-length", file: H + "H-Type Busbar (2).png" },
  { name: "nickel-strip-32650-2p-h-type", file: H + "H Type 2P.jpg" },
  { name: "h-type-nickel-strip-3p-coil-tail", file: H + "H Type 3P (2).jpg" },
  { name: "nickel-strip-32700-honeycomb-plate", file: FUSED + "Zig Zag/3.jpg" },
  { name: "nickel-strip-32700-honeycomb-weld-points", file: FUSED + "Zig Zag/1.jpg", crop: 0.55 },
  { name: "nickel-busbar-4p-h-type", file: PLATE + ".jpg" },
  { name: "nickel-busbar-4p-h-type-angled", file: PLATE + " (3).jpg" },
  { name: "nickel-busbar-4p-h-type-close", file: PLATE + " (2).jpg" },
  { name: "nickel-busbar-4p-fused-plates", file: FUSED + "Fuse Type 4P - (4).jpg" },
];

for (const job of JOBS) {
  let input = sharp(ROOT + job.file).rotate();
  if (job.crop) {
    const { data, info } = await input.toBuffer({ resolveWithObject: true });
    const width = Math.round(info.width * job.crop);
    const height = Math.round(info.height * job.crop);
    input = sharp(data).extract({
      width, height, left: Math.round((info.width - width) / 2), top: Math.round((info.height - height) / 2),
    });
  }
  const make = (width) =>
    input.clone().resize({ width, height: (width * 3) / 4, fit: "cover" }).sharpen({ sigma: 0.6 });
  const full = await make(1000).webp({ quality: 66 }).toFile(`${OUT}/${job.name}.webp`);
  const small = await make(600).webp({ quality: 62 }).toFile(`${OUT}/${job.name}-sm.webp`);
  console.log(`${job.name}: ${(full.size / 1024) | 0} KB, small ${(small.size / 1024) | 0} KB`);
}
