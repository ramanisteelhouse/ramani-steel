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

/**
 * Full-text search: any word that appears in the text of any page.
 *
 * The names-and-numbers index above stays the first answer; this catches everything
 * else ("annealed", "QR code", "heat exchanger"). Its file is the text of every
 * page, written by the build (scripts/build-search-text.mjs) and fetched only when
 * search is opened.
 */
export type TextPage = { h: string; n: string; x: string };
export type TextHit = { h: string; n: string; snippet: string; word: string };

const preparedText = new WeakMap<TextPage[], { page: TextPage; text: string; title: string }[]>();

export function searchText(pages: TextPage[], query: string, skip: string[] = [], limit = 6): TextHit[] {
  const q = normalise(query);
  if (q.length < 2) return [];
  const words = q.split(" ");
  let prepared = preparedText.get(pages);
  if (!prepared) {
    prepared = pages.map((page) => ({ page, text: ` ${normalise(page.x)} `, title: ` ${normalise(page.n)} ` }));
    preparedText.set(pages, prepared);
  }
  const trim = (path: string) => path.replace(/\/+$/, "") || "/";
  const skipped = new Set(skip.map(trim));
  // Short words must start a word ("ti" should not match "station").
  const needle = (word: string) => (word.length < 3 ? ` ${word}` : word);

  const scored: { hit: TextHit; score: number }[] = [];
  for (const { page, text, title } of prepared) {
    if (skipped.has(trim(page.h))) continue;
    if (!words.every((w) => text.includes(needle(w)) || title.includes(needle(w)))) continue;

    let score = text.includes(q) ? 20 : 0;
    for (const w of words) {
      if (title.includes(needle(w))) score += 30;
      score += Math.min(text.split(needle(w)).length - 1, 10);
    }

    const lower = page.x.toLowerCase();
    const typed = query.trim().toLowerCase();
    const word = [typed, ...words].find((w) => lower.includes(w)) ?? words[0];
    const at = Math.max(lower.indexOf(word), 0);
    const from = Math.max(at - 60, 0);
    const snippet = `${from > 0 ? "…" : ""}${page.x.slice(from, at + word.length + 80).trim()}…`;
    scored.push({ hit: { h: page.h, n: page.n, snippet, word: page.x.slice(at, at + word.length) }, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.hit);
}

let textPromise: Promise<TextPage[]> | null = null;
/** Resolves to an empty list if the file is missing, so name search still works. */
export function loadSearchText(url: string): Promise<TextPage[]> {
  textPromise ??= fetch(url)
    .then((response) => (response.ok ? (response.json() as Promise<TextPage[]>) : []))
    .catch(() => {
      textPromise = null;
      return [];
    });
  return textPromise;
}

/** The address that opens a page scrolled to the matched word, where the browser supports it. */
export const textHitHref = (hit: TextHit) => `${hit.h}#:~:text=${encodeURIComponent(hit.word).replace(/-/g, "%2D")}`;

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
