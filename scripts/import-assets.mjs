/**
 * One-off asset import.
 *
 * Pulls the company's own photography and logo off the Z: share, resizes it and
 * writes WebP into public/. Run it again whenever the source photos change:
 *
 *   node scripts/import-assets.mjs
 *
 * IMPORTANT — watermarks. The source tree carries three watermark variants of many
 * shots: "RSH" (Ramani Steel House), "Aurico"/"AAL" (the sister company) and "Raw"
 * (unbranded). Only RSH-watermarked and Raw images may be used on ramanisteel.com;
 * publishing an Aurico-watermarked photo here would put another company's brand on
 * this site. SOURCES below is hand-picked for that reason — do not glob the tree.
 */

import { readdir, mkdir, access } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const PHOTOS = "Z:/Photos - Stock, Infra/Product-wise Photos";
const LOGOS = "Z:/Letterhead, Envelope, Visiting Card, Logo/RSH";
const OUT = "public/images";

/** category slug -> source folders, in priority order. All RSH-watermarked. */
const SOURCES = {
  "pure-nickel": [
    "Nickel & Nickel Alloys/Coils, Precision Strip Coils/Pure Nickel Strip RSH Watermark",
  ],
  "nickel-alloys": ["Inconel/Round Bars - RSHWatermark"],
  inconel: [
    "Inconel/Round Bars - RSHWatermark",
    "Inconel/Inconel Sheet & Plate/Inconel Sheet & Plate - RSH Watremark",
  ],
  hastelloy: ["Hastelloy/Hastelloy - Sheet & Plate -  RSH Watermark"],
  titanium: [
    "Titanium/Ti Rods All Grade -RSH Watermark",
    "Titanium/Coils, Precision Strip Coils/Titanium Sheets - RSH watermarked",
  ],
  "stainless-steel": ["SS 304 Blocks/RSH Watermark"],
  "duplex-super-duplex": ["Super Duplex"],
  busbars: [
    "Copper/Copper Busbar - RSH watermark",
    "Aluminium Busbars/Aluminium Busbars (Nickel Plated)- RSH Watermark",
    "Nickel & Nickel Alloys/Nickel Strips + Busbar/H-Type Strips - RSH watermarked",
  ],
};

/** Hero imagery for the homepage and the Nippon partnership block. */
const FEATURE = {
  // Real NSSC Japan mill marking — genuine proof for the partnership section.
  "nssc-plate": "Super Duplex/Super Duplex Plates NSSC Japan Marking.jpg",
};

const IMAGE_RE = /\.(jpe?g|png|webp)$/i;
const MAX_PER_CATEGORY = 3;

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function imagesIn(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && IMAGE_RE.test(e.name))
      .map((e) => join(dir, e.name))
      .sort();
  } catch {
    return [];
  }
}

/**
 * Two widths per image: 1200 for a hero or detail view, 600 for a card. Quality 82
 * is the point where WebP stops being visibly lossy on brushed-metal surfaces,
 * which is most of this catalogue.
 */
async function emit(src, outBase) {
  for (const [suffix, width] of [["", 1200], ["-sm", 600]]) {
    const dest = `${outBase}${suffix}.webp`;
    await sharp(src)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(dest);
  }
}

async function main() {
  await mkdir(`${OUT}/products`, { recursive: true });
  await mkdir(`${OUT}/brand`, { recursive: true });

  let count = 0;

  for (const [slug, folders] of Object.entries(SOURCES)) {
    let picked = [];
    for (const folder of folders) {
      if (picked.length >= MAX_PER_CATEGORY) break;
      const found = await imagesIn(join(PHOTOS, folder));
      picked.push(...found.slice(0, MAX_PER_CATEGORY - picked.length));
    }

    if (picked.length === 0) {
      console.warn(`  ! ${slug}: no source images found`);
      continue;
    }

    for (const [i, src] of picked.entries()) {
      await emit(src, `${OUT}/products/${slug}-${i + 1}`);
      count++;
    }
    console.log(`  ${slug}: ${picked.length} image(s)`);
  }

  for (const [name, rel] of Object.entries(FEATURE)) {
    const src = join(PHOTOS, rel);
    if (await exists(src)) {
      await emit(src, `${OUT}/products/${name}`);
      count++;
      console.log(`  feature/${name}`);
    } else {
      console.warn(`  ! feature/${name}: missing`);
    }
  }

  // Logo: keep PNG, transparency matters and it is already small.
  const logoSrc = join(LOGOS, "Logo New/RAMANI STEEL HOUSE Logo -horizontal Transparent.png");
  if (await exists(logoSrc)) {
    await sharp(logoSrc)
      .resize({ width: 640, withoutEnlargement: true })
      .png({ compressionLevel: 9 })
      .toFile(`${OUT}/brand/logo-horizontal.png`);
    console.log("  brand/logo-horizontal.png");
  } else {
    console.warn("  ! logo not found at", logoSrc);
  }

  console.log(`\nDone. ${count} product image(s) written to ${OUT}/`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
