import Image from "next/image";
import { Designation } from "@/components/ui";
import { boxProps, type ProductImage } from "@/lib/images";
import { powderSheet } from "@/lib/powder-datasheets";
import { astmText, POWDER_PACKS, powderDesignation, unsText } from "@/lib/powder-designations";

/**
 * A powder at a glance: the photographs of the pack on one side and, beside them,
 * what a buyer needs to identify it — name, grade, UNS, ASTM, shape, particle
 * size and the facts printed on the pack.
 *
 * Photographs are shown whole (object-contain), never cropped, so the label stays
 * readable. Pack facts are read from our own labels; the lot number is that one
 * batch's, and the panel says so.
 */
export function PowderShowcase({
  slug,
  name,
  grade,
  images,
  caption,
}: {
  slug: string;
  name: string;
  grade: string;
  images: ProductImage[];
  caption: string | null;
}) {
  const designation = powderDesignation(slug);
  const pack = POWDER_PACKS[slug];
  const sheet = powderSheet(slug);
  const cuts = sheet
    ? [...new Set(sheet.psd.cuts.map((c) => c.cut.replace(/ \*$/, "")))].join(" · ")
    : "Cut chosen to suit your process";

  const rows: [string, React.ReactNode][] = [
    ["Product name", name],
    ["Grade", grade],
  ];
  if (pack) rows.push(["Composition", pack.composition]);
  if (designation) {
    rows.push(["UNS", <Designation key="uns">{unsText(designation)}</Designation>]);
    rows.push(["ASTM", <Designation key="astm">{astmText(slug, designation)}</Designation>]);
    if (designation.other) rows.push(["Also", <Designation key="other">{designation.other.join(", ")}</Designation>]);
    rows.push(["Powder shape", designation.shape]);
  }
  rows.push(["Particle size", cuts]);
  if (pack) {
    rows.push(
      ["Product no.", pack.productNo],
      [pack.lot ? "Cut of pack shown" : "Cut of this pack", pack.cut],
      pack.lot ? ["Lot no. of pack shown", pack.lot] : ["Lot no.", "Printed on each pack and its Certificate of Analysis"],
      ["Net quantity", pack.quantity],
    );
  } else {
    rows.push(["Lot no.", "Printed on each pack and its Certificate of Analysis"]);
  }
  rows.push(["Certificate", "Batch Certificate of Analysis with every lot"]);

  const [lead, ...rest] = images;

  return (
    <figure className="@container mt-8 overflow-hidden rounded-lg border border-line bg-surface">
      <div className={`grid ${lead ? "@xl:grid-cols-2" : ""}`}>
        {lead && (
          <div className="min-w-0 border-b border-line bg-surface-subtle @xl:border-r @xl:border-b-0">
            <a href={lead.src} target="_blank" rel="noopener" className="relative mx-auto block aspect-4/5 w-full max-w-md" aria-label={`Open the photograph: ${lead.alt}`}>
              <Image src={lead.src} alt={lead.alt} {...boxProps(lead.src)} priority sizes="(max-width: 768px) 100vw, 448px" className="absolute inset-0 h-full w-full object-contain" />
            </a>
            {rest.length > 0 && (
              <ul className={`grid gap-px border-t border-line bg-line ${rest.length === 1 ? "grid-cols-1" : rest.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
                {rest.map((image) => (
                  <li key={image.src} className={`relative bg-surface-subtle ${rest.length === 1 ? "aspect-4/3" : "aspect-square"}`}>
                    <a href={image.src} target="_blank" rel="noopener" className="absolute inset-0" aria-label={`Open the photograph: ${image.alt}`}>
                      <Image src={image.thumb} alt={image.alt} {...boxProps(image.thumb)} sizes={rest.length === 1 ? "(max-width: 576px) 100vw, 505px" : "180px"} className="absolute inset-0 h-full w-full object-contain" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="min-w-0 p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">Product details</h2>
          <dl className="mt-3 divide-y divide-line text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
                <dt className="font-semibold text-steel-700">{label}</dt>
                <dd className="min-w-0 break-words text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          {pack?.lot && (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              The lot number is the one on the pack photographed. The lot supplied to you is stated on its own label and Certificate of Analysis.
            </p>
          )}
        </div>
      </div>
      {caption && <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">{caption}</figcaption>}
    </figure>
  );
}
