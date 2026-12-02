import Image from "next/image";
import Link from "next/link";
import type { ProductImage } from "@/lib/images";

export type PowderTile = {
  href: string;
  name: string;
  text: string;
  image: ProductImage;
  /** CSS object-position, to keep the pack label above the description. */
  position?: string;
};

/**
 * Pack photographs with the product's description laid over them.
 *
 * The description slides up into the photograph as the tile is scrolled into view
 * (.tile-caption in globals.css). It is CSS only, so there is no script to load,
 * and browsers without scroll animations, or visitors who ask for less motion,
 * simply see it in place.
 */
export function PowderTiles({ tiles }: { tiles: PowderTile[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map((tile) => (
        <li key={tile.href} className="min-w-0">
          {/* overflow-clip, not hidden: a hidden box becomes the scroll container
              the animation would then measure against. */}
          <Link href={tile.href} className="group relative block aspect-3/4 overflow-clip rounded-lg border border-line bg-steel-900">
            <Image
              src={tile.image.src}
              alt={tile.image.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105 group-focus-visible:scale-105"
              style={{ objectPosition: tile.position ?? "center" }}
            />
            <span className="tile-caption absolute inset-x-0 bottom-0 block bg-linear-to-t from-black/90 via-black/75 to-transparent px-5 pb-5 pt-12 text-white">
              <span className="block text-lg font-bold">{tile.name}</span>
              <span className="mt-1 block text-sm leading-relaxed text-white/90">{tile.text}</span>
              <span className="mt-2 block text-sm font-semibold underline-offset-4 group-hover:underline">View details →</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
