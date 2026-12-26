/**
 * The other names a buyer types for the same material.
 *
 * A purchase officer searching for our Grade 2 bar types "titanium gr 2 round
 * bar", "CP titanium grade 2 rod", "UNS R50400 bar" or "ASME SB-348" — rarely the
 * catalogue name we chose. Every one of those names is a true name for the
 * material, so listing them is not keyword stuffing: it is telling the buyer, and
 * the search engine, that this page is the page they were looking for.
 *
 * The rule that keeps it honest: a variant is generated only from something
 * already verified — the grade name, the form we hold size data for, the UNS and
 * Werkstoff numbers, and the standards on the grade. Nothing is invented to widen
 * the net, and a designation we do not hold produces no variant at all.
 */

/**
 * The ASME equivalent of an ASTM specification.
 *
 * ASME adopts ASTM material specifications verbatim into Section II of the
 * Boiler and Pressure Vessel Code and prefixes them with S: ASTM B348 becomes
 * ASME SB-348, ASTM A240 becomes ASME SA-240. Pressure-vessel buyers order
 * against the ASME number, and a page carrying only the ASTM number misses them.
 *
 * Returns null for anything that is not a plain ASTM A- or B-series number,
 * rather than guessing at a mapping that may not exist.
 */
export function asmeEquivalent(standard: string): string | null {
  const match = /^ASTM\s+([AB])[\s-]?(\d+[A-Z]?)$/i.exec(standard.trim());
  if (!match) return null;
  return `ASME S${match[1].toUpperCase()}-${match[2].toUpperCase()}`;
}

/** Every standard in a list, each followed by its ASME equivalent where one exists. */
export function withAsmeEquivalents(standards: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of standards) {
    // "ASTM B265 / B348" holds two specs in one string; the second inherits the
    // first's prefix, which is how the standards themselves are written.
    // The slash in a Chinese "GB/T" number is part of the name, not a list.
    const parts = raw.split(/(?<!\bGB)\//).map((p) => p.trim()).filter(Boolean);
    let prefix = "";
    for (const part of parts) {
      const full = /^ASTM/i.test(part) ? part : `${prefix} ${part}`.trim();
      if (/^ASTM/i.test(full)) prefix = "ASTM";
      out.push(full);
      const asme = asmeEquivalent(full);
      if (asme) out.push(asme);
    }
  }
  return [...new Set(out)];
}

/**
 * The product forms each ASTM specification covers.
 *
 * A specification's scope names the forms it applies to: B348 is bar and billet,
 * B265 is strip, sheet and plate, A276 is bar and shapes. So the standards
 * already listed against a grade tell us, factually, which forms that grade is
 * normally supplied in — no guessing, and no claim that outruns the stock file,
 * because sizes still come only from our own product data.
 *
 * This matters for being found at all. Buyers search "titanium grade 2 round
 * bar"; a grade whose stock file happens to hold only plate rows would otherwise
 * never say the words, even though bar is inside the scope of both the AS9120
 * certificate and the standard the buyer is ordering against.
 *
 * Only specifications already in use on the site are listed. An unknown
 * specification contributes no forms rather than a guess.
 */
const FORMS_BY_SPEC: Record<string, string[]> = {
  // Titanium
  B265: ["Sheet", "Plate", "Strip"],
  B348: ["Round Bar", "Billet"],
  // Nickel and nickel alloys — the B-series pairs a flat-product spec with a bar spec
  B160: ["Round Bar", "Rod"],
  B162: ["Sheet", "Plate", "Strip"],
  B166: ["Round Bar", "Rod"],
  B168: ["Sheet", "Plate", "Strip"],
  B408: ["Round Bar", "Rod"],
  B409: ["Sheet", "Plate", "Strip"],
  B424: ["Sheet", "Plate", "Strip"],
  B425: ["Round Bar", "Rod"],
  B435: ["Sheet", "Plate", "Strip"],
  B443: ["Sheet", "Plate", "Strip"],
  B446: ["Round Bar", "Rod"],
  B572: ["Round Bar", "Rod"],
  B574: ["Round Bar", "Rod"],
  B575: ["Sheet", "Plate", "Strip"],
  B637: ["Round Bar", "Forging"],
  B670: ["Sheet", "Plate", "Strip"],
  B865: ["Round Bar", "Rod"],
  B187: ["Bar", "Busbar", "Rod"],
  // Stainless, duplex and precipitation-hardening
  A182: ["Forging", "Flange"],
  A240: ["Plate", "Sheet", "Strip"],
  A276: ["Round Bar", "Flat Bar"],
  A564: ["Round Bar", "Forging"],
  A582: ["Round Bar"],
  A693: ["Plate", "Sheet", "Strip"],
  A790: ["Pipe", "Tube"],
};

/** Bare specification numbers in a list of standards: "ASTM B265 / B348" -> B265, B348. */
function specNumbers(standards: readonly string[]): string[] {
  const out: string[] = [];
  for (const standard of standards) {
    for (const match of standard.matchAll(/\bS?([AB])[\s-]?(\d{2,4})\b/gi)) {
      out.push(`${match[1].toUpperCase()}${match[2]}`);
    }
  }
  return [...new Set(out)];
}

/**
 * The forms the grade's own standards cover, most searched first.
 *
 * Round bar leads because it is the highest-volume enquiry form, then plate and
 * sheet; anything else keeps the order its specification gave.
 */
export function formsFromStandards(standards: readonly string[]): string[] {
  const forms = specNumbers(standards).flatMap((n) => FORMS_BY_SPEC[n] ?? []);
  const priority = ["Round Bar", "Plate", "Sheet"];
  return [...new Set(forms)].sort((a, b) => {
    const ia = priority.indexOf(a);
    const ib = priority.indexOf(b);
    return (ia === -1 ? priority.length : ia) - (ib === -1 ? priority.length : ib);
  });
}

/** "Titanium Grade 2" → "Titanium Gr 2"; left alone when it says no "Grade". */
function abbreviateGrade(name: string): string | null {
  return /\bgrade\s+\d/i.test(name) ? name.replace(/\bgrade\s+/i, "Gr ") : null;
}

/**
 * "CP Titanium Grade 2" — the trade shorthand for the unalloyed grades.
 *
 * Only ever applied to a grade the standards data calls commercially pure, so an
 * alloy grade never picks it up.
 */
function commerciallyPureName(name: string, type: string | null): string | null {
  if (!type || !/commercially pure/i.test(type)) return null;
  if (/^cp\b/i.test(name)) return null;
  return `CP ${name}`;
}

export type SearchNameInput = {
  name: string;
  forms: readonly string[];
  uns: string | null;
  werkstoff?: string | null;
  /** The alloy type from the standards data, used only to detect CP grades. */
  type?: string | null;
  alsoKnownAs?: string | null;
  standards: readonly string[];
};

/**
 * The names this page should be findable by, most useful first.
 *
 * Grade names are crossed with the forms we actually hold size data for, because
 * "Grade 2 round bar" and "Grade 2 plate" are different purchases and different
 * searches. Where no form is known the grade names stand alone rather than being
 * crossed with a form we cannot evidence.
 */
export function searchNames(input: SearchNameInput): string[] {
  const { name, forms, uns, werkstoff, type, alsoKnownAs, standards } = input;

  const gradeNames = [
    name,
    abbreviateGrade(name),
    commerciallyPureName(name, type ?? null),
    alsoKnownAs ?? null,
  ].filter((n): n is string => Boolean(n));

  // Forms we hold sizes for come first, then the forms the grade's own standards
  // cover — which is how "round bar" reaches a page whose stock file happens to
  // hold only plate rows.
  //
  // Three at most: crossing four grade names with every form produces twenty
  // near-identical lines, which reads as padding to a buyer and to Google alike.
  const stockForms = [
    ...new Set(
      forms
        .filter((f) => !/rolled/i.test(f))
        .map((f) => f.replace(/\s*\(.*\)$/, "")),
    ),
  ].slice(0, 2); // capped, or sheet/plate/coil would crowd out round bar below

  const usableForms = [...stockForms, ...formsFromStandards(standards)]
    .filter((f, i, all) => all.indexOf(f) === i)
    .slice(0, 3);

  const names: string[] = [];
  for (const gradeName of gradeNames) {
    if (usableForms.length === 0) {
      names.push(gradeName);
      continue;
    }
    for (const form of usableForms) {
      names.push(
        gradeName.toLowerCase().includes(form.toLowerCase())
          ? gradeName
          : `${gradeName} ${form}`,
      );
    }
  }

  const designations = [
    uns ? `UNS ${uns}` : null,
    werkstoff ? `Werkstoff ${werkstoff}` : null,
    ...withAsmeEquivalents(standards),
  ].filter((d): d is string => Boolean(d));

  return [...new Set([...names, ...designations])];
}
