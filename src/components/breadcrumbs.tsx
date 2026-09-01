import Link from "next/link";

export type Crumb = { name: string; path: string };

/**
 * Breadcrumb trail.
 *
 * Renders the visible trail only. The matching BreadcrumbList JSON-LD is emitted by
 * the page via `breadcrumbSchema`, so the two always describe the same trail.
 * The last crumb is the current page and is not a link.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  if (trail.length < 2) return null;

  return (
    <nav aria-label="Breadcrumb" className="border-b border-line bg-surface-subtle">
      <div className="container-page">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 py-3 text-sm">
          {trail.map((crumb, i) => {
            const isLast = i === trail.length - 1;
            return (
              <li key={crumb.path} className="flex items-center gap-2">
                {isLast ? (
                  <span aria-current="page" className="font-medium text-steel-800">
                    {crumb.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={crumb.path}
                      className="text-muted hover:text-brand-700 hover:underline"
                    >
                      {crumb.name}
                    </Link>
                    <span aria-hidden="true" className="text-steel-300">/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
