import { updatedOn } from "@/lib/site";

/**
 * "Last updated" stamp for pages that quote standards data.
 *
 * Shown to the reader and mirrored as `dateModified` in the page's schema, so a
 * person and an answer engine see the same date.
 */
export function Reviewed({ updatedAt }: { updatedAt?: string | null }) {
  const { iso, label } = updatedOn(updatedAt);
  return (
    <p className="mt-3 text-sm text-muted">
      Page last updated <time dateTime={iso}>{label}</time>.
    </p>
  );
}
