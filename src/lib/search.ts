/**
 * Site search: a small index and the matching rules, shared by the search box in the
 * header and the /search page.
 *
 * Everything runs in the visitor's browser against one small JSON file
 * (/search-index.json, built from the catalogue at build time), because the site is
 * static and there is no server to ask. The file is only fetched when someone opens
 * search, so it costs nothing on a normal page view.
 *
 * Matching is built for how buyers type a grade:
 *  - "inconel 625", "625" and "n06625" all find Inconel 625 (names, UNS numbers,
 *    grades and common aliases are all searchable);
 *  - "ti6al4v" finds "Ti-6Al-4V" (spaces and punctuation are ignored in a second,
 *    compact comparison);
 *  - every word typed must match, as the start of a word or, for three or more
 *    characters, anywhere inside one.
 */

export type SearchItem = {
  /** What it is: shown as a small label. */
  t: "Grade" | "Material" | "Industry" | "Page";
  /** Display name. */
  n: string;
  /** Link. */
  h: string;
  /** Secondary line: UNS number, family. */
  s?: string;
  /** Extra words to match on, never shown. */
  k?: string;
};

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

type Prepared = { item: SearchItem; name: string; nameTokens: string[]; tokens: string[]; compact: string };
const cache = new WeakMap<SearchItem[], Prepared[]>();

function prepare(items: SearchItem[]): Prepared[] {
  let prepared = cache.get(items);
  if (!prepared) {
    prepared = items.map((item) => {
      const name = normalise(item.n);
      const all = normalise(`${item.n} ${item.s ?? ""} ${item.k ?? ""}`);
      return {
        item,
        name,
        nameTokens: name.split(" "),
        tokens: all.split(" "),
        compact: all.replace(/ /g, ""),
      };
    });
    cache.set(items, prepared);
  }
  return prepared;
}

const TYPE_BONUS: Record<SearchItem["t"], number> = { Grade: 4, Material: 3, Industry: 1, Page: 0 };

export function searchItems(items: SearchItem[], query: string, limit = 8): SearchItem[] {
  const q = normalise(query);
  if (!q) return [];
  const words = q.split(" ");
  const compactQuery = q.replace(/ /g, "");

  const scored: { item: SearchItem; score: number }[] = [];
  for (const p of prepare(items)) {
    let score = 0;
    let matched = true;

    for (const word of words) {
      if (p.nameTokens.some((t) => t.startsWith(word))) score += 10;
      else if (p.tokens.some((t) => t.startsWith(word))) score += 5;
      else if (word.length >= 3 && p.tokens.some((t) => t.includes(word))) score += 2;
      else {
        matched = false;
        break;
      }
    }

    // "ti6al4v" against "Ti-6Al-4V": the same letters without the separators.
    if (!matched && compactQuery.length >= 3 && p.compact.includes(compactQuery)) {
      matched = true;
      score += 3;
    }
    if (!matched) continue;

    if (p.name === q) score += 100;
    else if (p.name.startsWith(q)) score += 40;
    else if (p.name.includes(q)) score += 15;
    score += TYPE_BONUS[p.item.t];
    score -= p.name.length * 0.05; // shorter names first among equals
    scored.push({ item: p.item, score });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item);
}

/** Fetched once per page view, only when search is opened. */
let indexPromise: Promise<SearchItem[]> | null = null;
export function loadSearchIndex(url: string): Promise<SearchItem[]> {
  indexPromise ??= fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(`search index: HTTP ${response.status}`);
      return response.json() as Promise<SearchItem[]>;
    })
    .catch((error) => {
      indexPromise = null; // let the next open try again
      throw error;
    });
  return indexPromise;
}

/** Searches worth showing before anything is typed. */
export const POPULAR_SEARCHES = [
  "Inconel 625",
  "Titanium Grade 5",
  "316L",
  "Duplex 2205",
  "Hastelloy C276",
  "Nickel 201",
  "Metal powder",
  "Busbar",
];
