/**
 * Whether this build is the static export.
 *
 * GitHub Pages serves files, not a Node server, so the static export drops every
 * feature that needs one: the enquiry server action, the legacy redirects, the
 * security headers and image optimisation. That makes it a preview of the design
 * and the content — not the real site, which must be hosted somewhere that can
 * run a server or the enquiry forms silently stop capturing leads.
 *
 * Set by NEXT_PUBLIC_STATIC_EXPORT=1, read on both server and client so a
 * component can render a contact panel where the form would be.
 */
export const STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

/**
 * Where the site is served from, when that is not the domain root.
 *
 * GitHub Pages serves a project site under /<repo>. Next prefixes its own
 * bundles and every next/link href automatically, but a plain string passed to
 * next/image is used verbatim once image optimisation is off — so files in
 * public/ need the prefix applied by hand.
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH
  ? `/${process.env.NEXT_PUBLIC_BASE_PATH.replace(/^\/+/, "").replace(/\/+$/, "")}`
  : "";

/** Prefix a root-relative path to a file in public/ with the deployment base path. */
export function assetPath(path: string): string {
  if (!BASE_PATH || !path.startsWith("/")) return path;
  return `${BASE_PATH}${path}`;
}
