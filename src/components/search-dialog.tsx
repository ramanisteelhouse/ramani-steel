"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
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

/**
 * The search box that opens from the header.
 *
 * A native <dialog> opened with showModal(), so the browser supplies the focus trap,
 * the Escape key and the backdrop, and screen readers treat it as a dialog. Results
 * are a listbox the input controls: Up and Down move through them, Enter opens the
 * highlighted one, Escape closes. The index is fetched when this component first
 * mounts (that is, when search is first opened), never on an ordinary page view.
 */
export function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [pages, setPages] = useState<TextPage[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadSearchIndex(assetPath("/search-index.json"))
      .then((loaded) => !cancelled && setItems(loaded))
      .catch(() => !cancelled && setFailed(true));
    loadSearchText(assetPath("/search-text.json")).then((loaded) => !cancelled && setPages(loaded));
    return () => {
      cancelled = true;
    };
  }, []);

  const results = useMemo(() => (items ? searchItems(items, query, 6) : []), [items, query]);
  // Pages that mention the words, beyond the ones already listed by name.
  const hits = useMemo(
    () => (pages ? searchText(pages, query, results.map((r) => r.h), 6) : []),
    [pages, query, results],
  );
  const total = results.length + hits.length;

  const open = (item: SearchItem) => {
    onClose();
    router.push(item.h);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, total - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const hit = hits[active - results.length];
      if (results[active]) open(results[active]);
      else if (hit) {
        onClose();
        // A full load, so the browser scrolls to the word.
        window.location.assign(assetPath(textHitHref(hit)));
      } else if (query.trim()) {
        onClose();
        router.push(`/search/?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      aria-label="Search the site"
      className="m-0 mx-auto mt-[8vh] w-[min(40rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-steel-900/55"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-steel-500">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={total > 0}
          aria-controls={listId}
          aria-activedescendant={active < total ? `${listId}-${active}` : undefined}
          aria-label="Search grades, materials and industries"
          placeholder="Search a grade, UNS number or material, e.g. Inconel 625"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="min-h-14 w-full bg-transparent py-3 text-base outline-none placeholder:text-steel-500"
        />
        <button type="button" onClick={onClose} className="shrink-0 rounded-md border border-line px-2 py-1 text-xs font-semibold text-steel-600 hover:bg-steel-50">
          Esc
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        {failed && (
          <p className="px-3 py-6 text-sm text-muted">
            Search could not load just now. Try the <Link href="/products" onClick={onClose} className="font-semibold text-brand-700 underline">product list</Link>.
          </p>
        )}

        {!failed && !query.trim() && (
          <div className="px-3 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-steel-500">Popular searches</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <li key={term}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                    className="rounded-full border border-line px-3 py-1.5 text-sm font-medium text-steel-700 hover:border-brand-400 hover:text-brand-700"
                  >
                    {term}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!failed && query.trim() && items && pages && total === 0 && (
          <div className="px-3 py-6 text-sm text-muted">
            <p>
              No page on this site mentions <strong className="text-steel-900">{query}</strong>. Check the spelling, or send us the grade and we will confirm.
            </p>
            <Link href="/request-quote" onClick={onClose} className="mt-3 inline-block font-semibold text-brand-700 hover:underline">
              Request an Offer →
            </Link>
          </div>
        )}

        {total > 0 && (
          <ul id={listId} role="listbox" aria-label="Search results">
            {results.map((item, i) => (
              <li
                key={item.h + item.n}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
              >
                <Link
                  href={item.h}
                  onClick={onClose}
                  tabIndex={-1}
                  className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 ${i === active ? "bg-brand-50" : ""}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-steel-900">{item.n}</span>
                    {item.s && <span className="block truncate text-xs text-muted">{item.s}</span>}
                  </span>
                  <span className="shrink-0 rounded-full bg-steel-100 px-2 py-0.5 text-[11px] font-semibold text-steel-600">{item.t}</span>
                </Link>
              </li>
            ))}
            {hits.length > 0 && (
              <li role="presentation" className="px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wider text-steel-500">
                Mentioned on these pages
              </li>
            )}
            {hits.map((hit, n) => {
              const i = results.length + n;
              return (
                <li key={hit.h} id={`${listId}-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)}>
                  <a href={assetPath(textHitHref(hit))} onClick={onClose} tabIndex={-1} className={`block rounded-lg px-3 py-2.5 ${i === active ? "bg-brand-50" : ""}`}>
                    <span className="block truncate font-semibold text-steel-900">{hit.n}</span>
                    <span className="block truncate text-xs text-muted">{hit.snippet}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {query.trim() && (
        <div className="border-t border-line px-4 py-2.5 text-sm">
          <Link href={`/search/?q=${encodeURIComponent(query.trim())}`} onClick={onClose} className="font-semibold text-brand-700 hover:underline">
            See all results for &ldquo;{query.trim()}&rdquo; →
          </Link>
        </div>
      )}
    </dialog>
  );
}
