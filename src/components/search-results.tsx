"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { assetPath } from "@/lib/build-mode";
import {
  loadSearchIndex,
  loadSearchText,
  POPULAR_SEARCHES,
  searchItems,
  searchText,
  textHitHref,
  type SearchItem,
  type TextPage,
} from "@/lib/search";

/** The address is only read, never watched, so there is nothing to subscribe to. */
const noSubscription = () => () => {};
const queryFromAddress = () => new URLSearchParams(window.location.search).get("q") ?? "";

/**
 * The /search page: the same search as the header box, with a full-width results
 * list. The query lives in the address (?q=), so a result page can be shared or
 * reached from a search engine's sitelinks box. Read from the address in the
 * browser because the page is a static file with no server to read it.
 */
export function SearchResults() {
  const initialQuery = useSyncExternalStore(noSubscription, queryFromAddress, () => "");
  // null until the visitor types here; from then on the box is theirs.
  const [typed, setQuery] = useState<string | null>(null);
  const query = typed ?? initialQuery;
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [pages, setPages] = useState<TextPage[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadSearchIndex(assetPath("/search-index.json")).then(setItems).catch(() => setFailed(true));
    loadSearchText(assetPath("/search-text.json")).then(setPages);
  }, []);

  const results = useMemo(() => (items ? searchItems(items, query, 40) : []), [items, query]);
  const hits = useMemo(
    () => (pages ? searchText(pages, query, results.map((r) => r.h), 200) : []),
    [pages, query, results],
  );
  const total = results.length + hits.length;

  const update = (value: string) => {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  };

  return (
    <div>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="max-w-2xl">
        <label htmlFor="site-search" className="sr-only">
          Search grades, materials and industries
        </label>
        <input
          id="site-search"
          type="search"
          value={query}
          onChange={(event) => update(event.target.value)}
          placeholder="Search a grade, UNS number or material, e.g. Inconel 625"
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 w-full rounded-md border border-steel-300 bg-surface px-4 text-base"
        />
      </form>

      {failed && <p className="mt-6 text-muted">Search could not load just now. Browse the <Link href="/products" className="font-semibold text-brand-700 underline">product list</Link> instead.</p>}

      {!query.trim() && (
        <div className="mt-6">
          <p className="text-sm font-semibold text-steel-800">Popular searches</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {POPULAR_SEARCHES.map((term) => (
              <li key={term}>
                <button type="button" onClick={() => update(term)} className="rounded-full border border-line px-3 py-1.5 text-sm font-medium text-steel-700 hover:border-brand-400 hover:text-brand-700">
                  {term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {query.trim() && items && pages && (
        <p className="mt-6 text-sm text-muted" aria-live="polite">
          {total === 0 ? "No results" : `${total} result${total === 1 ? "" : "s"}`} for <strong className="text-steel-900">{query.trim()}</strong>
        </p>
      )}

      {results.length > 0 && (
        <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-surface">
          {results.map((item) => (
            <li key={item.h + item.n}>
              <Link href={item.h} className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-brand-50">
                <span className="min-w-0">
                  <span className="block font-semibold text-steel-900">{item.n}</span>
                  {item.s && <span className="block text-sm text-muted">{item.s}</span>}
                </span>
                <span className="shrink-0 rounded-full bg-steel-100 px-2.5 py-0.5 text-xs font-semibold text-steel-600">{item.t}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hits.length > 0 && (
        <>
          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider text-muted">Mentioned on these pages</h2>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-surface">
            {hits.map((hit) => (
              <li key={hit.h}>
                <a href={assetPath(textHitHref(hit))} className="block px-4 py-3.5 hover:bg-brand-50">
                  <span className="block font-semibold text-steel-900">{hit.n}</span>
                  <span className="mt-0.5 block text-sm text-muted">{hit.snippet}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {query.trim() && items && pages && total === 0 && (
        <p className="mt-4 text-muted">
          Nothing matches that. Send us the grade and we will confirm what we hold:{" "}
          <Link href="/request-quote" className="font-semibold text-brand-700 underline">request an offer</Link>.
        </p>
      )}
    </div>
  );
}
