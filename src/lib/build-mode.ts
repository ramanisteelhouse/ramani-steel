/**
 * How this build is shipped.
 *
 * The site is hosted as plain files on GitHub Pages, so the build is a static
 * export: no Node server exists at runtime. That drops every feature that needs
 * one — the enquiry server action, redirects, response headers, image
 * optimisation — and each has a static replacement (see DEPLOYMENT.md).
 *
 * Three independent switches, because three different situations need them:
 *
 *   STATIC_EXPORT  NEXT_PUBLIC_STATIC_EXPORT=1
 *     Always set when building for Pages, for the live site and the preview alike.
 *
 *   NOINDEX        NEXT_PUBLIC_NOINDEX=1
 *     The review copy on github.io. Every page is noindex and robots.txt
 *     disallows everything, so a second public copy of the site cannot compete
 *     with the real domain in search results. Never set for the live site.
 *
 *   STATIC_FORMS   NEXT_PUBLIC_STATIC_FORMS=1
 *     Enquiry forms submit straight from the browser to the database's
 *     submit_enquiry() function (migration 0005). Off until that migration has
 *     been applied; with it off the forms are replaced by a phone/email panel,
 *     because a form that looks live but cannot save a lead is worse than none.
 *
 * All read on both server and client so a component can render the right thing.
 */
export const STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
export const NOINDEX = process.env.NEXT_PUBLIC_NOINDEX === "1";
export const STATIC_FORMS = process.env.NEXT_PUBLIC_STATIC_FORMS === "1";

/** True when the enquiry form should be replaced by the phone/email panel. */
export const FORMS_UNAVAILABLE = STATIC_EXPORT && !STATIC_FORMS;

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
