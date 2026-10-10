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
 * this site. Every source below is hand-picked for that reason — do not glob the
 * tree. Folders labelled only "Watermark" were checked by eye before being added.
 *
 * Deliberately NOT imported, after review:
 *  - "Nickel Alloy Plates,Sheets - Raw/Aurico 800H-UNS N08811 Plates" — Aurico stock.
 *  - "Pure-nickel-round-bar-watermark.png" — a studio-style render, not stock.
 *  - Factory photographs — workers' faces are identifiable, and one shows a
 *    customer part number on the tooling.
 *  - assets/powder/ti64_1.png — its label reads "ASTM B348 / AMS 4928", which are
 *    bar standards, not powder standards. Publishing it would state a wrong spec.
 *  - assets/powder/cocrmo_1.png and ss316l_1.png — digital renders.
 *  - "SS 304 Blocks/RSH Watermark/4.jpg" — not a product photo at all: the blank
 *    RSH watermark stamp on an empty white canvas, evidently left in the folder
 *    by whoever produced the watermarked set. Folder sort order put it third,
 *    which is how a watermark-only image ended up on the Stainless Steel
 *    category page. See EXCLUDED_SOURCE_FILES.
 *  - "SS 304 Blocks/RSH Watermark/SS bLOCK (1).jpg" — a real stock photo, but it
 *    shows several blocks with different handwritten grade tags in one frame.
 *    Using it needs a caption that does not claim a single grade, which is a
 *    judgement call left for deliberate review rather than picked up
 *    automatically by number-of-files-in-folder.
 */

import { readdir, mkdir, access, copyFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const PHOTOS = "Z:/Photos - Stock, Infra/Product-wise Photos";
const LOGOS = "Z:/Letterhead, Envelope, Visiting Card, Logo/RSH";
const ASSETS = "Z:/Marketing & Intro/Marketing/ramani-steel-house/assets";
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

/**
 * Company photographs for the About page, from a different root than the
 * product-wise tree.
 */
const COMPANY_PHOTOS = {
  "nssc-visit-1": "Z:/Photos - Stock, Infra/Client Visit/NSSC Visit - RSH.jpeg",
  "nssc-visit-2": "Z:/Photos - Stock, Infra/Client Visit/NSSC visit - RSH.jpg",
};

/**
 * Photographs of a specific grade, identified by its mill stamp or a handwritten
 * grade mark visible in the frame. Written to public/images/grades/<slug>-<n>.
 *
 * The powder images are styled marketing images rather than photographs of stock;
 * the site captions them as illustrative. See src/lib/images.ts.
 */
const GRADE_PHOTOS = {
  "inconel-718": [`${PHOTOS}/Inconel/Inconel Sheet & Plate/Inconel - 718 - 1.8mm Sheet & Plate -Watermark/Inconel - 718 - 1.8mm (2).jpg`],
  "inconel-600": [`${PHOTOS}/Inconel/Inconel Sheet & Plate/Inconel 600 3mm Sheet & Plate/Alloy 600 Sheet UNS N06600 ASTM B168 - 3mm.jpeg`],
  "inconel-601": [`${PHOTOS}/Inconel/Inconel Sheet & Plate/Inconel Sheet & Plate - RSH Watremark/1.jpg`],
  "inconel-625": [`${PHOTOS}/Inconel/Inconel Sheet & Plate/Inconel Sheet & Plate - RSH Watremark/2.jpg`],
  "hastelloy-c276": [
    `${PHOTOS}/Hastelloy/Hestelloy Round Bars - Watermark/Alloy C276.jpg`,
    `${ASSETS}/hastelloy/hast_c276_coil.jpg`,
  ],
  "hastelloy-c22": [
    `${PHOTOS}/Hastelloy/Hestelloy Round Bars - Watermark/Hastelloy C22 (2).jpg`,
    `${ASSETS}/hastelloy/hast_c22_coil.jpg`,
  ],
  // Titanium. Each is grade-marked in the frame or named for its grade in the
  // source folder. Two sources are RSH-watermarked; "Titanium Sheets - Raw" is the
  // unbranded original, which this site may use (Aurico-marked files may not).
  "titanium-grade-2": [
    `${PHOTOS}/Titanium/Coils, Precision Strip Coils/Titanium Sheets - watermark/Titanium Gr 2 - Sheets.png`,
    `${PHOTOS}/Titanium/Coils, Precision Strip Coils/Titanium Sheets - watermark/Titanium Gr-2 Sheets.png`,
  ],
  "titanium-grade-4": [`${PHOTOS}/Titanium/Coils, Precision Strip Coils/Titanium Sheets - Raw/Titanium- Grade-4-sheets.jpeg`],
  "titanium-grade-5": [`${PHOTOS}/Titanium/Ti Rods All Grade -RSH Watermark/Ti Grade 5 Round Bar.jpeg`],
  "titanium-grade-7": [`${PHOTOS}/Titanium/Ti Rods All Grade -RSH Watermark/Ti gr 7 Round Bar.jpg`],
  // Not a grade: thin sheet unrolled from a coil, for the titanium sheets page.
  "titanium-sheet-gauge": [`${PHOTOS}/Titanium/Coils, Precision Strip Coils/Titanium Sheets - RSH watermarked/Titanium coil all grade (5).jpg`],
  "powder-alsi10mg": [`${ASSETS}/powder/alsi10mg_1.png`],
  "powder-cpti-gr2": [`${ASSETS}/powder/cpti_gr2_1.png`],
  "powder-h13": [`${ASSETS}/powder/h13_1.png`],
  "powder-inconel-625": [`${ASSETS}/powder/inconel625_1.png`],
  "powder-inconel-718": [`${ASSETS}/powder/inconel718_1.png`],
  "powder-ms1": [`${ASSETS}/powder/ms1_1.png`],
};

/** General stock photography, used where a family has no photograph of its own. */
const STOCK_PHOTOS = {
  warehouse: "Z:/Photos - Stock, Infra/RSH & Warehouse/warehouse.jpg",
};

/**
 * Certificates, copied verbatim as PDFs for download.
 *
 * Not converted or re-rendered: a buyer's QA department wants the original
 * document, and an image of a certificate is worth much less than the file.
 *
 * ISO 14001 is included but its number and validity could NOT be read — both
 * 14001 PDFs are image-only scans with no text layer, and this machine has no
 * pdftoppm/OCR to read them. Those fields stay unknown in src/lib/site.ts rather
 * than being guessed. See BUSINESS_REQUIREMENTS.md.
 */
const CERTIFICATES = {
  "iso-9001-2015": "ISO Registration Certificate with IAF -9001-2015  RSH.pdf",
  "as9120-2018": "UQ - 2024102430 - AS9120-2018- RAMANI STEEL HOUSE   UKCERT.pdf",
  "iso-14001": "ISO CERTIFICATE 14001 - RSH new.pdf",
};

const CERT_DIR =
  "Z:/Company docs - Legal etc/Ramani/Ceritificates - GST etc/Quality Certificates";

const IMAGE_RE = /\.(jpe?g|png|webp)$/i;
const MAX_PER_CATEGORY = 3;

/**
 * Files that live in a picked source folder but are not stock photos.
 *
 * imagesIn() picks the first MAX_PER_CATEGORY files by sorted filename, so a
 * stray non-photo in a folder is picked as confidently as a real one — this is
 * how a blank watermark stamp ended up published as a product photo. See the
 * file header for what each of these is and why it is here rather than in the
 * per-category source list above.
 */
const EXCLUDED_SOURCE_FILES = new Set([
  "SS 304 Blocks/RSH Watermark/4.jpg",
]);

/**
 * Hand-picked photos, in display order, for a category whose sort-order picks
 * were not the best frames in the folder.
 *
 * imagesIn() takes the first MAX_PER_CATEGORY files by filename, which is an
 * accident of how the folder was named, not an editorial choice. For pure nickel
 * that put "1.jpg" first — a coil with a dark curled tail of strip falling across
 * the frame, which read as a smudge on the homepage card. Pinned files go first,
 * in this order, and any remaining slots are filled from the sorted list.
 *
 * Paths are relative to PHOTOS.
 */
const PINNED_FILES = {
  "pure-nickel": [
    "Nickel & Nickel Alloys/Coils, Precision Strip Coils/Pure Nickel Strip RSH Watermark/Pure Nickel Strip (2).jpg",
    "Nickel & Nickel Alloys/Coils, Precision Strip Coils/Pure Nickel Strip RSH Watermark/12.jpg",
    "Nickel & Nickel Alloys/Coils, Precision Strip Coils/Pure Nickel Strip RSH Watermark/Pure Nickel Strips (3).jpg",
  ],
};

/** `--only=slug` regenerates one category without re-encoding the rest. */
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7) ?? null;

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function imagesIn(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && IMAGE_RE.test(e.name))
      .map((e) => join(dir, e.name))
      .filter((p) => {
        // join() gives back OS-native separators (backslashes on Windows),
        // while PHOTOS and EXCLUDED_SOURCE_FILES are written with forward
        // slashes — normalise both sides before comparing, or the prefix
        // strip below silently matches nothing and every file survives.
        const normalised = p.replace(/\\/g, "/");
        const relative = normalised.replace(`${PHOTOS}/`, "");
        return !EXCLUDED_SOURCE_FILES.has(relative);
      })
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
    if (ONLY && slug !== ONLY) continue;

    let picked = [];
    for (const rel of PINNED_FILES[slug] ?? []) {
      const full = join(PHOTOS, rel);
      if (await exists(full)) picked.push(full);
      else console.warn(`  ! pinned file missing: ${rel}`);
    }
    for (const folder of folders) {
      if (picked.length >= MAX_PER_CATEGORY) break;
      const found = (await imagesIn(join(PHOTOS, folder))).filter(
        (f) => !picked.includes(f),
      );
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

  // Company photographs (About page)
  await mkdir(`${OUT}/about`, { recursive: true });
  for (const [name, src] of Object.entries(COMPANY_PHOTOS)) {
    if (await exists(src)) {
      await emit(src, `${OUT}/about/${name}`);
      count++;
      console.log(`  about/${name}`);
    } else {
      console.warn(`  ! about/${name}: missing`);
    }
  }

  // Grade-specific photographs
  await mkdir(`${OUT}/grades`, { recursive: true });
  for (const [slug, files] of Object.entries(GRADE_PHOTOS)) {
    for (const [i, src] of files.entries()) {
      if (await exists(src)) {
        await emit(src, `${OUT}/grades/${slug}-${i + 1}`);
        count++;
        console.log(`  grades/${slug}-${i + 1}`);
      } else {
        console.warn(`  ! grades/${slug}-${i + 1}: missing ${src}`);
      }
    }
  }

  // General stock photographs
  await mkdir(`${OUT}/stock`, { recursive: true });
  for (const [name, src] of Object.entries(STOCK_PHOTOS)) {
    if (await exists(src)) {
      await emit(src, `${OUT}/stock/${name}`);
      count++;
      console.log(`  stock/${name}`);
    } else {
      console.warn(`  ! stock/${name}: missing`);
    }
  }

  // Certificates, copied byte-for-byte. QA departments want the original file.
  await mkdir("public/documents", { recursive: true });
  for (const [name, file] of Object.entries(CERTIFICATES)) {
    const src = join(CERT_DIR, file);
    if (await exists(src)) {
      await copyFile(src, `public/documents/${name}.pdf`);
      console.log(`  documents/${name}.pdf`);
    } else {
      console.warn(`  ! documents/${name}: missing`);
    }
  }

  // Logo: the vector original, copied rather than rasterised.
  //
  // It carries the wordmark's gradient and stays crisp at any size, which the
  // 640px PNG it replaced could not — the header renders it at 64px on desktop
  // and it is the first thing on every page.
  const logoSrc = join(LOGOS, "Logo New/RSH SVG logo/Ramani_Steel_House_Logo_Horizontal_3.svg");
  if (await exists(logoSrc)) {
    await copyFile(logoSrc, `${OUT}/brand/logo-horizontal.svg`);
    console.log("  brand/logo-horizontal.svg");
  } else {
    console.warn("  ! logo not found at", logoSrc);
  }

  console.log(`\nDone. ${count} image(s) written to ${OUT}/`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
