import Image from "next/image";
import { boxProps, rangeImage } from "@/lib/images";

/**
 * A six-photograph mosaic of the material families, for the About page.
 *
 * Built from the same 4:3 range photographs as the home page grid, so it adds no
 * new files and the images are already cached by the visitor's browser. Lazy
 * loaded, with fixed aspect ratios so nothing shifts as it arrives.
 */
const ORDER = ["pure-nickel", "nickel-alloys", "stainless-steel", "busbars", "titanium", "duplex-super-duplex"];

export function RangeMosaic() {
  const tiles = ORDER.flatMap((slug) => {
    const image = rangeImage(slug);
    return image ? [{ slug, image }] : [];
  });

  return (
    <figure>
      <div className="grid grid-cols-2 gap-2">
        {tiles.map(({ slug, image }) => (
          <div key={slug} className="relative aspect-4/3 overflow-hidden rounded-md border border-line bg-surface-subtle">
            <Image
              src={image.thumb}
              alt={image.alt}
              {...boxProps(image.thumb)}
              sizes="(max-width: 1024px) 50vw, 20vw"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
      <figcaption className="mt-2 text-sm text-muted">
        The material families we supply. Some pictures are illustrative.
      </figcaption>
    </figure>
  );
}
