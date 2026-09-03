// Aggregates the company product file into per-grade, per-form size ranges.
//
// Source: Sample_Product_File on the Z: share — Ramani Steel House's own listing
// data. Output feeds src/lib/specs.ts by hand, so a human sees the numbers before
// they are published. Run: node scripts/parse-stock.mjs

import { readFileSync } from "node:fs";

const raw = readFileSync("Z:/Marketing & Intro/Sample_Product_File (24) (1).csv", "latin1");

// Minimal RFC4180 parser — the file has quoted fields containing newlines.
function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const rows = parseCsv(raw);
const header = rows[0].map((h) => h.trim());
const idx = (name) => header.findIndex((h) => h.toLowerCase().startsWith(name.toLowerCase()));

const I = {
  name: idx("Product Name"), grade: idx("Grade"), specs: idx("Specs"),
  form: idx("Form/Finish"), thick: idx("Thickness"), width: idx("Width"), length: idx("Length"),
};

const num = (s) => {
  const m = String(s || "").match(/[\d.]+/);
  return m ? parseFloat(m[0]) : null;
};

const clean = (s) => String(s || "").trim();

const byGrade = new Map();

for (const r of rows.slice(1)) {
  const grade = clean(r[I.grade]);
  const name = clean(r[I.name]);
  if (!/titanium|^ti /i.test(name + " " + grade)) continue;
  if (!grade) continue;

  const form = clean(r[I.form]) || "—";
  const specs = clean(r[I.specs]);
  // Skip offcuts/scrap: not a sellable size range
  if (/scrap|jaali|sample/i.test(specs + " " + form)) continue;

  // Grade labels are entered by hand and drift: "TI Gr 1" vs "Ti Gr 1",
  // "Ti CP1 / Ti Gr 4" for the same material. Normalise before grouping.
  const key = grade
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^TI\b/i, "Ti")
    .replace(/^Ti CP1 \/ Ti Gr 4$/i, "Ti Gr 4")
    .replace(/^Ti Gr(\d)/i, "Ti Gr $1");

  if (!byGrade.has(key)) byGrade.set(key, { forms: new Map(), standards: new Set() });
  const g = byGrade.get(key);

  for (const s of specs.split("/")) {
    const t = s.trim();
    // Drop the edition suffix (B265-20a, B265:2015) and fix an OCR-style typo
    // that appears in the source data.
    if (/^AST|^ASME/i.test(t)) {
      g.standards.add(t.replace(/[-:].*$/, "").trim().replace(/B26S/i, "B265"));
    }
  }

  const formKey = form.replace(/^2B$/, "Sheet (2B finish)").replace(/^CR$/, "Cold rolled").replace(/^HR$/, "Hot rolled");
  if (!g.forms.has(formKey)) g.forms.set(formKey, { thick: [], width: [], length: [], n: 0 });
  const f = g.forms.get(formKey);
  f.n++;
  const t = num(r[I.thick]), w = num(r[I.width]), l = num(r[I.length]);
  if (t) f.thick.push(t);
  if (w) f.width.push(w);
  if (l) f.length.push(l);
}

const range = (arr) => {
  if (!arr.length) return null;
  const min = Math.min(...arr), max = Math.max(...arr);
  return min === max ? `${min}` : `${min} – ${max}`;
};

const out = {};
for (const [grade, g] of [...byGrade].sort()) {
  out[grade] = {
    standards: [...g.standards].sort(),
    forms: Object.fromEntries(
      [...g.forms].map(([f, v]) => [f, {
        rows: v.n,
        thickness_mm: range(v.thick),
        width_mm: range(v.width),
        length_mm: range(v.length),
      }]),
    ),
  };
}

console.log(JSON.stringify(out, null, 1));
