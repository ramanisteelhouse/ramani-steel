import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { DataTable, PageSection } from "@/components/spec-blocks";
import { ButtonLink, Section, SectionHeading } from "@/components/ui";
import { assetPath } from "@/lib/build-mode";
import { boxProps, STRIP_PATTERN_PHOTOS } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";
import {
  rupees, STRIP_DESPATCH, STRIP_MOQ, STRIP_PRICES_AS_OF, STRIP_ROWS,
  STRIP_THICKNESSES, STRIP_WIDTHS,
} from "@/lib/strip-data";

// A fixed route, like the titanium form pages: the static segment takes
// precedence over /products/[category], and the page needs no database row.
const PATH = "/products/nickel-strip-patterns";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
  { name: "Busbars & Nickel Strip", path: "/products/busbars" },
  { name: "Strip patterns", path: PATH },
];

export const metadata: Metadata = buildMetadata({
  title: "Nickel Strip Patterns: H-Type, Zig-Zag, Fuse",
  description:
    "How H-type, zig-zag, honeycomb, fuse-type and plain nickel strip differ, which cells each suits, and listed thicknesses and prices per kg. Made in Mumbai.",
  path: PATH,
  ogImage: STRIP_PATTERN_PHOTOS.hType.src,
});

const PATTERNS = [
  {
    name: "H-type",
    photo: STRIP_PATTERN_PHOTOS.hType,
    text: "Two rows of weld points joined by cross-links, with a window punched between them. It is the usual choice for cells standing in straight rows, and is listed for 2, 3 and 4 cells in parallel.",
  },
  {
    name: "Zig-zag",
    photo: STRIP_PATTERN_PHOTOS.zigZag,
    text: "A wavy outline that follows cells set in staggered rows. The no-fuse version keeps the full width of metal in each link and leaves protection to the rest of the pack.",
  },
  {
    name: "Honeycomb",
    photo: STRIP_PATTERN_PHOTOS.honeycomb,
    text: "Triangular openings for tightly nested cells. The listed honeycomb patterns narrow the metal around each weld point, so they also act as fused links.",
  },
  {
    name: "Fuse-type",
    photo: STRIP_PATTERN_PHOTOS.fuse,
    text: "Cuts around each weld point leave a narrow neck that is designed to open if one cell draws fault current. The neck adds resistance and heat in normal use, which is the price of the protection.",
  },
  {
    name: "Custom",
    photo: STRIP_PATTERN_PHOTOS.custom,
    text: "Punched to your drawing when the cell spacing or layout is your own. Tooling is made for new patterns.",
  },
  {
    name: "Plain",
    photo: STRIP_PATTERN_PHOTOS.plain,
    text: "Unpunched strip slit to width, for series links, tabs, prototypes and layouts that no punched pattern fits.",
  },
];

const FAQS = [
  {
    question: "Which nickel strip pattern is best for a battery pack?",
    answer:
      "None is best for every pack. Start from the holder: straight rows suit H-type, staggered cells suit zig-zag or honeycomb. Then decide whether each cell needs its own fuse neck, and check the section against your continuous current.",
  },
  {
    question: "Is a fuse-type strip the same as a fuse?",
    answer:
      "No. It has no tested fuse rating. The narrowed neck is designed to open first, but the current at which it does depends on thickness, neck width, cooling and duration. Test it in your pack and keep the protection in your battery management system.",
  },
  {
    question: "What should I send to get a quotation?",
    answer:
      "The cell format, cells in parallel and in series, centre distance of the holder, strip thickness, continuous current, whether you want coil or cut lengths, and the quantity. A drawing covers most of these.",
  },
  {
    question: "What is the minimum order?",
    answer: `${STRIP_MOQ}. Despatch is about 7 days from order confirmation.`,
  },
];

const CELL_LABEL: Record<string, { label: string; href: string | null }> = {
  "18650": { label: "18650", href: "/products/busbars/nickel-strip-18650" },
  "21700": { label: "21700", href: "/products/busbars/nickel-strip-21700" },
  "32650": { label: "32650", href: "/products/busbars/nickel-strip-32650" },
  "32700": { label: "32700", href: "/products/busbars/nickel-strip-32700" },
  plain: { label: "Any (plain strip)", href: "/products/busbars/plain-nickel-strip" },
  custom: { label: "Custom layout", href: "/products/busbars/nickel-busbar" },
};

export default function NickelStripPatternsPage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL), faqSchema(FAQS))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Nickel strip"
          title="Nickel Strip Patterns for Lithium-Ion Battery Packs"
          description="We punch pure nickel strip in Mumbai in H-type, zig-zag, honeycomb and fuse-type patterns, and slit it plain. This page shows how they differ and what is listed for each cell size."
        />

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PATTERNS.map((pattern) => (
            <li key={pattern.name} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="relative aspect-4/3">
                <Image
                  src={assetPath(pattern.photo.thumb)}
                  alt={pattern.photo.alt}
                  {...boxProps(pattern.photo.thumb)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="border-t border-line p-5">
                <h2 className="text-lg font-semibold text-steel-900">{pattern.name} nickel strip</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{pattern.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="subtle">
        <PageSection id="sizes" title="Listed patterns by cell size">
          <p className="-mt-2 mb-4 max-w-3xl text-sm text-muted">
            Thickness: {STRIP_THICKNESSES}. Width: {STRIP_WIDTHS}. Minimum order {STRIP_MOQ}.{" "}
            {STRIP_DESPATCH}. Rates are indicative per kg as of {STRIP_PRICES_AS_OF} and are
            confirmed on quotation.
          </p>
          <DataTable
            caption="Listed nickel strip patterns by cell size, with thickness and indicative price per kg"
            minWidth="40rem"
            head={["Cell", "Pattern", "Parallel", "Thickness", "Price per kg"]}
            rows={STRIP_ROWS.map((r) => {
              const cell = CELL_LABEL[r.cells];
              return [
                cell.href ? (
                  <Link key="cell" href={cell.href} className="font-medium text-brand-700 underline">
                    {cell.label}
                  </Link>
                ) : (
                  cell.label
                ),
                r.pattern,
                r.layout,
                r.thickness,
                rupees(r.price),
              ];
            })}
          />
        </PageSection>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
          <PageSection id="faqs" title="Common questions about strip patterns">
            <dl>
              {FAQS.map((faq) => (
                <div key={faq.question} className="border-b border-line py-5 first:border-t">
                  <dt className="font-semibold text-steel-900">{faq.question}</dt>
                  <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <ButtonLink href="/request-quote">Send your cell layout</ButtonLink>
            </div>
          </PageSection>
          <QuickEnquiry productName="Nickel strip" />
        </div>
      </Section>
    </>
  );
}
