/**
 * Image loader for the static export.
 *
 * A static host cannot resize images on request, so every photograph is made
 * once, at build time, in two widths: the full image (1200 px) and a "-sm" copy
 * (600 px). This loader is what lets next/image choose between them. It is asked
 * for each width in the generated srcset, and answers with the small file for
 * anything up to a phone's width and the full file above that, so a phone does not
 * download the 1200 px image to paint it into a 375 px column.
 *
 * Anything that is not one of those WebP pairs (an SVG, a PNG share card) is
 * returned untouched.
 */

/** Requests up to this many pixels wide get the 600 px file. */
const SMALL_UP_TO = 750;

export default function imageLoader({ src, width }: { src: string; width: number }): string {
  if (!src.endsWith(".webp")) return src;

  const base = src.endsWith("-sm.webp") ? src.slice(0, -"-sm.webp".length) : src.slice(0, -".webp".length);
  return width <= SMALL_UP_TO ? `${base}-sm.webp` : `${base}.webp`;
}
