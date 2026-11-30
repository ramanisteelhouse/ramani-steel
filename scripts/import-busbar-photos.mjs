/**
 * Product photographs for individual busbar pages.
 *
 *   node scripts/import-busbar-photos.mjs
 *
 * The busbar family used to show the same copper-busbar photographs on every busbar
 * page, so the Aluminium Busbar page showed copper. These put each product's own
 * photographs on its own page. Sources are in Z:/Photos - Stock, Infra/Product-wise
 * Photos, all unbranded or RSH-watermarked (no Aurico marks):
 *
 *   aluminium-busbar                "Aluminium Busbars/Aluminium Busbars" (unbranded originals)
 *   nickel-plated-copper-busbar     "Copper/Nickel plated copper Busbar - RSH watermark"
 *   nickel-copper-sandwich-busbar   "Copper/Cu-Ni Sandwich Busbar/Copper Nickel Sandwich Busbars - RSH Watremark"
 *
 * Each gallery is an even number of photographs (the product page lays them out
 * two across), so the sandwich busbar, whose folder holds three, uses two.
 *
 * Not done: Nickel Busbar (its folder holds no photographs) and Nickel Plated Steel
 * Busbar (the only steel photographs are labelled "MS Busbar", mild steel, and are
 * not confirmed as plated), which keep the family photographs.
 *
 * Output goes to public/images/grades/<name>.webp and <name>-sm.webp, named for what
 * they show so image search can read the file name.
 */

import sharp from "sharp";

const ROOT = "Z:/Photos - Stock, Infra/Product-wise Photos/";
const OUT = "public/images/grades";

const JOBS = [
  // Aluminium busbar: our own, unbranded, from the Aluminium Busbars folder
  { name: "aluminium-busbar-set-on-blue-surface", file: "Aluminium Busbars/Aluminium Busbars/Aluminium Busbars (5).jpeg", width: 1000, q: 66 },
  { name: "aluminium-busbar-bent-and-flat-plate", file: "Aluminium Busbars/Aluminium Busbars/Aluminium Busbars.jpg", width: 1152 },
  { name: "aluminium-busbar-flat-plate-with-studs", file: "Aluminium Busbars/Aluminium Busbars/Aluminium Busbars (2).jpg", width: 1152 },
  { name: "aluminium-busbar-bent-section", file: "Aluminium Busbars/Aluminium Busbars/Aluminium Busbars (3).jpg", width: 1152 },

  // Nickel-plated copper busbar (RSH-watermarked)
  { name: "nickel-plated-copper-busbar-heat-shrink-sleeved", file: "Copper/Nickel plated copper Busbar - RSH watermark/HST Sleeved, Nickel Plated Copper busbar (1).jpg", width: 1000 },
  { name: "nickel-plated-copper-busbar-sleeved-set", file: "Copper/Nickel plated copper Busbar - RSH watermark/HST Sleeved, Nickel Plated Copper busbar (2).jpg", width: 1000 },
  { name: "nickel-plated-copper-busbar-punched-strip", file: "Copper/Nickel plated copper Busbar - RSH watermark/Nickel Plated Copper Strip Type 2.jpg", width: 1000 },
  { name: "nickel-plated-copper-busbar-punched-plate", file: "Copper/Nickel plated copper Busbar - RSH watermark/Nickel Plated Copper Busbar.jpg", width: 1000 },

  // Nickel-copper sandwich busbar (RSH-watermarked)
  { name: "nickel-copper-sandwich-busbar-stamped-1", file: "Copper/Cu-Ni Sandwich Busbar/Copper Nickel Sandwich Busbars - RSH Watremark/2.jpg", width: 1000, q: 68 },
  { name: "nickel-copper-sandwich-busbar-stamped-2", file: "Copper/Cu-Ni Sandwich Busbar/Copper Nickel Sandwich Busbars - RSH Watremark/1.jpg", width: 1000, q: 68 },
];

for (const job of JOBS) {
  const input = sharp(ROOT + job.file).rotate();
  const make = (width) => input.clone().resize({ width, withoutEnlargement: true }).modulate({ saturation: 1.04 }).sharpen({ sigma: 0.7, m1: 0.6, m2: 1.6 });
  const full = await make(job.width).webp({ quality: job.q ?? 80 }).toFile(`${OUT}/${job.name}.webp`);
  const small = await make(600).webp({ quality: (job.q ?? 80) - 4 }).toFile(`${OUT}/${job.name}-sm.webp`);
  console.log(`${job.name}: ${full.width}x${full.height} ${(full.size / 1024) | 0} KB, small ${(small.size / 1024) | 0} KB`);
}
