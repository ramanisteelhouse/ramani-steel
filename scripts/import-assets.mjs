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

import { readdir, mkdir, access, copyFile } from "node:fs/promises";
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

/**
 * Company photographs for the About page, from a different root than the
 * product-wise tree.
 */
const COMPANY_PHOTOS = {
  "nssc-visit-1": "Z:/Photos - Stock, Infra/Client Visit/NSSC Visit - RSH.jpeg",
  "nssc-visit-2": "Z:/Photos - Stock, Infra/Client Visit/NSSC visit - RSH.jpg",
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
