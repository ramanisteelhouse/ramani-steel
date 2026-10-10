import type { ReactNode } from "react";

/**
 * Building blocks shared by every page that presents specification data: the
 * grade pages and the titanium form pages. One definition, so a table looks and
 * behaves identically wherever it appears.
 */

/**
 * A titled, anchor-addressable block. `scroll-mt` keeps the heading clear of the
 * sticky header when reached from the table of contents.
 */
export function PageSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <h2 id={id} className="scroll-mt-28 text-xl font-bold text-steel-900">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Striped data table that scrolls inside itself on narrow screens. */
export function DataTable({
  caption,
  head,
  rows,
  minWidth,
  numeric = false,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
  minWidth?: string;
  /** Monospace the value cells so digits align in columns. */
  numeric?: boolean;
}) {
  return (
    <div className="table-scroll rounded-lg border border-line">
      <table
        className="w-full border-collapse text-left text-sm"
        style={minWidth ? { minWidth } : undefined}
      >
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-surface-subtle">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold text-steel-800">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
              {row.map((cell, j) =>
                j === 0 ? (
                  <th
                    key={j}
                    scope="row"
                    className="border-b border-line px-4 py-3 font-medium text-steel-900"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={j}
                    className={`border-b border-line px-4 py-3 text-ink ${numeric ? "designation" : ""}`}
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
