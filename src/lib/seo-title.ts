/**
 * Budget-aware title selection.
 *
 * Titles are built as a list of candidates, most descriptive first, and the first
 * one that fits is used. This replaces a single fixed formula that either wasted
 * space on short names or got truncated mid-phrase on long ones:
 *
 *   "Titanium Grade 2 Sheet Supplier & Stockist in Mumbai, India"   fits, 59
 *   "Titanium Grade 5 (Ti-6Al-4V) Sheet Supplier & Stockist in…"    would not,
 *     so it falls through to
 *   "Titanium Grade 5 (Ti-6Al-4V) Sheet Stockist in Mumbai, India"  fits, 60
 *
 * The budget matches the clamp in buildMetadata, which stays as the backstop if
 * no candidate fits.
 */

/** Characters available before the " | Ramani Steel House" suffix. */
export const TITLE_BUDGET = 60;

export function fitTitle(candidates: (string | null | undefined)[]): string {
  const usable = candidates.filter((c): c is string => Boolean(c && c.trim()));
  if (usable.length === 0) throw new Error("fitTitle needs at least one candidate");
  return usable.find((c) => c.length <= TITLE_BUDGET) ?? usable[usable.length - 1];
}

/**
 * Candidate titles for a supplier page, from richest to leanest.
 *
 * "Stockist" and "Mumbai" are both genuine search terms for this trade — every
 * ranking reference page reviewed uses at least one — so they are kept for as
 * long as the length allows, and dropped in that order when it does not.
 */
export function supplierTitles(subject: string): string[] {
  return [
    `${subject} Supplier & Stockist in Mumbai, India`,
    `${subject} Stockist in Mumbai, India`,
    `${subject} Supplier & Stockist in India`,
    `${subject} Stockist in India`,
    `${subject} Supplier India`,
  ];
}
