import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { CtaBand } from "@/components/cta-band";
import { PowderTiles } from "@/components/powder-tiles";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { QuoteForm } from "@/components/quote-form";
import { POWDER_APPLICATIONS, POWDER_BUYERS } from "@/lib/powder-buyers";
import { PowderOrderNote } from "@/components/powder-order-note";
import { POWDER_MOQ } from "@/lib/powder-buyers";
import {
  ButtonLink, Card, Designation, Section, SectionHeading,
} from "@/components/ui";
import {
  getCategories, getCategory, getProducts, getProductsByCategory, getSubcategories,
  productPath,
} from "@/lib/data";
import { categoryImage, categoryPhotos, photoCaption, productPhotos, boxProps, STRIP_PATTERN_PHOTOS } from "@/lib/images";
import { astmText, powderDesignation, unsBadge, unsText } from "@/lib/powder-designations";
import { MATERIAL_STANDARDS } from "@/lib/material-standards";
import { BATTERY_STRIP_FITMENT, POWDER_PSD } from "@/lib/specs";
import { assetPath } from "@/lib/build-mode";
import { STRIP_MOQ } from "@/lib/strip-data";
import { breadcrumbSchema, buildMetadata, faqSchema, itemListSchema, jsonLdGraph } from "@/lib/seo";
import { CATEGORY_SEO } from "@/lib/seo-pages";
import { fitTitle, supplierTitles } from "@/lib/seo-title";
import { FAMILY_TRADEMARKS, PROCESSING, PRODUCT_FORMS } from "@/lib/site";
import { TrademarkNotice } from "@/components/trademark-notice";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";

type Params = { params: Promise<{ category: string }> };

/**
 * Powders that belong to a metal family, so the family page links to them. A buyer
 * on the Inconel page may well want 718 as powder, and the powder page should
 * have links in from the material it is made of, not only from its own category.
 */
const POWDER_CROSSLINKS: Record<string, string[]> = {
  inconel: ["powder-inconel-625", "powder-inconel-718"],
  "nickel-alloys": ["powder-inconel-625", "powder-inconel-718"],
  "stainless-steel": ["powder-ss316l"],
};

/** The 316L powder pack on the stainless steel page, with its way through to the powder. */
function Ss316lPowder() {
  const photos = productPhotos("powder-ss316l", "metal-powder");
  if (!photos) return null;
  const href = "/products/metal-powder/powder-ss316l";
  return (
    <figure className="mt-10">
      <h3 className="text-xl font-bold text-steel-900">SS316L powder for additive manufacturing</h3>
      <p className="mt-2 max-w-3xl text-muted">
        316L stainless steel is also supplied as spherical powder, 15 to 53 µm, in 25 kg pails.
      </p>
      <ul className="mt-5 grid max-w-2xl grid-cols-2 gap-3">
        {photos.images.map((image) => (
          <li key={image.src}>
            <Link href={href} className="relative block aspect-3/4 overflow-hidden rounded-lg border border-line">
              <Image
                src={image.thumb}
                alt={image.alt}
                fill
                sizes="(max-width: 704px) 50vw, 330px"
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </Link>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-sm text-muted">
        {photoCaption(photos.scope, "SS316L powder")}{" "}
        <Link href={href} className="font-semibold text-brand-700 hover:underline">
          See the SS316L powder details
        </Link>
        .
      </figcaption>
    </figure>
  );
}

/**
 * Meta descriptions under ~110 characters waste the snippet. A short category
 * summary gets one plain, true sentence of next steps appended.
 */
function describeCategory(summary: string): string {
  return summary.length >= 110
    ? summary
    : `${summary} Stocked in Mumbai and cut to size. Send the grade, size and quantity for a quote.`;
}

/** The packs shown as photo tiles on the metal powder page. */
const POWDER_TILES = [
  { slug: "powder-ti64", name: "Ti-6Al-4V Grade 5", position: "50% 80%", text: "The most used titanium alloy, strong for its low weight. 5 kg packs." },
  { slug: "powder-cocrmo", name: "CoCrMo", position: "50% 50%", text: "Cobalt-chrome-molybdenum to ASTM F75, with very high wear resistance. 5 kg bottles." },
  { slug: "powder-inconel-718", name: "Inconel 718", position: "50% 50%", text: "A nickel superalloy that keeps its strength at high temperature. 10 kg packs." },
];

/**
 * Questions a powder buyer asks, answered from the particle size table and the
 * pack photographs. The cut-to-process pairing is established additive-
 * manufacturing convention, so each answer sends the buyer to their machine
 * maker for the final word.
 */
function powderFaqs(): { question: string; answer: string }[] {
  const cut = (process: RegExp) => POWDER_PSD.find((p) => process.test(p.process))!.cut;
  return [
    {
      question: "Which metal powder particle size is used for laser powder bed fusion?",
      answer: `The usual cut for laser powder bed fusion (L-PBF, SLM, DMLS) is ${cut(/Laser powder bed/)}. Your machine maker's parameter set is the final word, so confirm the cut before ordering.`,
    },
    {
      question: "Which powder size suits binder jetting and metal injection moulding?",
      answer: `Binder jetting and fine metal injection moulding use the finest cut, ${cut(/Binder jetting, fine/)}.`,
    },
    {
      question: "Which powder size is used for electron beam melting?",
      answer: `Electron beam melting uses the coarser ${cut(/Electron beam/)} cut, which also suits coarse binder jetting.`,
    },
    {
      question: "What size is powder for directed energy deposition?",
      answer: `Directed energy deposition and thermal spray use ${cut(/Directed energy/)}, and blown-powder DED a ${cut(/DED, blown/)} cut.`,
    },
    {
      question: "What is the minimum order quantity for metal powder?",
      answer: `The minimum order quantity for our metal powder is ${POWDER_MOQ}. Send the grade, particle size cut and quantity and we will confirm availability and price.`,
    },
    {
      question: "How is the metal powder packed?",
      answer: "Packs are labelled with the grade, particle size cut and lot. Ti-6Al-4V and CoCrMo are packed in 5 kg containers, Inconel 718 in 10 kg and SS316L in 25 kg pails. Ask us for the pack size of any other alloy.",
    },
  ];
}

/**
 * Question-and-answer pairs built only from what the catalogue holds: the grades
 * listed, their designations, and the forms and processing the company supplies.
 * Nothing here is invented, so the answers stay true as products are added.
 */
function categoryFaqs(
  name: string,
  grades: { name: string }[],
  slug: string,
): { question: string; answer: string }[] {
  const lower = name.toLowerCase();
  const faqs: { question: string; answer: string }[] = slug === "metal-powder" ? powderFaqs() : [];
  if (grades.length > 0) {
    faqs.push({
      question: `Which ${lower} grades does Ramani Steel House supply?`,
      answer: `We supply ${grades.map((g) => g.name).join(", ")}. Each grade has its own page with the specification, chemistry and available forms.`,
    });
  }
  const powder = slug === "metal-powder";
  faqs.push(
    {
      question: `In what forms can I buy ${lower}?`,
      answer: powder
        ? "As powder in particle size cuts matched to the process, packed and labelled, with a batch Certificate of Analysis. The alumina grade is a nanopowder."
        : `We supply ${PRODUCT_FORMS.join(", ").toLowerCase()}, subject to grade and current stock. Cutting is available by ${PROCESSING.join(", ").toLowerCase()}.`,
    },
    {
      question: `How do I get a price for ${lower}?`,
      answer: `Send the grade, ${powder ? "particle size cut" : "form, size"} and quantity through the quote form, or call the sales desk. We confirm availability and price against that requirement.`,
    },
    {
      question: `Where is ${lower} supplied from?`,
      // The powder line is recent; the founding year belongs to the company, not to it.
      answer:
        slug === "metal-powder"
          ? "From our warehouse in Mumbai, to buyers across India and for export."
          : "From our warehouse in Mumbai, to buyers across India and for export. Ramani Steel House has traded in specialty metals since 1974.",
    },
  );
  return faqs;
}

/** Every published category becomes a static route. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};

  const seo = CATEGORY_SEO[category.slug];
  return buildMetadata({
    title: fitTitle(seo?.titles ?? supplierTitles(category.name)),
    description: seo?.description ?? describeCategory(category.summary),
    path: `/products/${category.slug}`,
    ogImage: categoryPhotos(category.slug).images[0]?.src ?? null,
  });
}

export default async function CategoryPage({ params }: Params) {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const [products, subcategories, allCategories] = await Promise.all([
    getProductsByCategory(slug),
    getSubcategories(slug),
    getCategories(),
  ]);

  // A sub-category's breadcrumb has to pass through its parent, otherwise the trail
  // and the BreadcrumbList would disagree with the site's actual hierarchy.
  const parent = category.parentSlug
    ? allCategories.find((c) => c.slug === category.parentSlug)
    : null;

  const photos = categoryPhotos(category.slug);
  const [hero, ...gallery] = photos.images;

  const trail = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    ...(parent ? [{ name: parent.name, path: `/products/${parent.slug}` }] : []),
    { name: category.name, path: `/products/${category.slug}` },
  ];

  // Grades with published ASTM data, in catalogue order. Sub-family grades roll up,
  // so the Nickel Alloys page compares Inconel, Incoloy, Monel and Hastelloy.
  const comparedGrades = products.filter((p) => MATERIAL_STANDARDS[p.slug]);
  const faqs = categoryFaqs(category.name, products, category.slug);
  const isPowder = category.slug === "metal-powder";
  const powderLinks = POWDER_CROSSLINKS[category.slug] ?? [];
  const linkedPowders =
    powderLinks.length > 0
      ? (await getProducts()).filter((p) => powderLinks.includes(p.slug))
      : [];

  return (
    <>
      <JsonLd
        json={jsonLdGraph(
          breadcrumbSchema(trail),
          faqSchema(faqs),
          ...(isPowder
            ? [
                itemListSchema({
                  name: "Metal powder for additive manufacturing supplied by Ramani Steel House",
                  path: `/products/${category.slug}`,
                  items: products.map((p) => ({ name: p.name, path: productPath(p) })),
                }),
              ]
            : []),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className={isPowder ? "rise-in min-w-0" : "min-w-0"}>
            <SectionHeading
              as="h1"
              eyebrow={parent ? parent.name : "Product range"}
              title={CATEGORY_SEO[category.slug]?.h1 ?? category.name}
              description={category.summary}
            />
            {FAMILY_TRADEMARKS[category.slug] && (
              <div className="mt-6">
                <TrademarkNotice {...FAMILY_TRADEMARKS[category.slug]} />
              </div>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/request-quote">Request a quote</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">Talk to sales</ButtonLink>
            </div>
            {isPowder && <PowderOrderNote className="mt-5" />}
          </div>

          {/* Our own stock, captioned by what it actually shows. */}
          {hero && (
            <figure className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className={isPowder ? "settle-in relative aspect-video overflow-hidden" : "relative aspect-4/3"}>
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              {photos.scope !== "family" && (
                <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
                  {photoCaption(photos.scope, category.name)}
                </figcaption>
              )}
            </figure>
          )}
        </div>
      </Section>

      {isPowder && (
        <Section tone="subtle" className="pt-0">
          <h2 className="mb-5 text-2xl font-bold text-steel-900">Our powder packs</h2>
          <PowderTiles
            tiles={POWDER_TILES.map((tile) => ({
              href: `/products/metal-powder/${tile.slug}`,
              name: tile.name,
              text: tile.text,
              position: tile.position,
              image: productPhotos(tile.slug, "metal-powder")!.images[0],
            }))}
          />
        </Section>
      )}

      {gallery.length > 0 && (
        <Section tone="subtle" className="pt-0">
          <h2 className="sr-only">{category.name} photographs</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((image) => (
              <figure
                key={image.src}
                className="relative aspect-4/3 overflow-hidden rounded-lg border border-line"
              >
                <Image
                  src={image.thumb}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className={photos.scope === "packaged" ? "object-contain" : "object-cover"}
                />
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/*
        Metal powder: the particle size cuts and the alloys, as tables.

        A powder buyer's first two questions are "which size for my machine" and
        "which alloy to which standard". Both are answered here as data rather than
        prose, with each alloy linking to its own page. The cut-to-process pairing
        is additive-manufacturing convention (see POWDER_PSD in specs.ts), so the
        table says to confirm with the machine maker.
      */}
      {isPowder && (
        <Section tone="subtle" className={gallery.length > 0 ? "" : "pt-0"}>
          <h2 className="text-2xl font-bold text-steel-900">
            Metal powder particle size cuts and the process each suits
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Gas-atomised and plasma-atomised spherical powder, supplied in particle size cuts matched to the
            process. The pairing below is common additive-manufacturing practice; each
            grade&rsquo;s page gives the cuts on its own datasheet. Confirm the cut against
            your machine maker&rsquo;s parameters.
          </p>
          <div className="table-scroll mt-6 rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
              <caption className="sr-only">Metal powder particle size cuts and the process each suits</caption>
              <thead>
                <tr className="border-b border-line bg-surface-subtle">
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Particle size cut</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Typical process</th>
                </tr>
              </thead>
              <tbody>
                {POWDER_PSD.map((row, i) => (
                  <tr key={row.cut} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
                    <th scope="row" className="designation border-b border-line px-4 py-3 text-steel-900">{row.cut}</th>
                    <td className="border-b border-line px-4 py-3 text-muted">{row.process}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-12 text-2xl font-bold text-steel-900">
            Who buys this powder
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Most of our powder goes to a few kinds of buyer. Find yours, then tell us the grade and the process in the form below.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POWDER_BUYERS.map((buyer) => (
              <li key={buyer.label} className="flex flex-col rounded-lg border border-line bg-surface p-5">
                <h3 className="font-semibold text-steel-900">{buyer.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{buyer.text}</p>
                <p className="mt-3 text-sm text-steel-800">
                  <span className="font-semibold">Grades: </span>
                  {buyer.grades.join(", ")}
                </p>
                <a href="#enquire" className="mt-auto pt-4 text-sm font-semibold text-brand-700 hover:underline">
                  Request a quote →
                </a>
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold text-steel-900">
            Metal powder alloys and the standard each is supplied to
          </h2>
          <div className="table-scroll mt-6 rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
              <caption className="sr-only">Metal powder alloys with UNS number, ASTM specification and other standards</caption>
              <thead>
                <tr className="border-b border-line bg-surface-subtle">
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Powder</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">UNS</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">ASTM</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Other standards</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.slug} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
                    <th scope="row" className="border-b border-line px-4 py-3">
                      <Link href={productPath(p)} className="font-semibold text-brand-700 hover:underline">
                        {p.name}
                      </Link>
                    </th>
                    <td className="designation border-b border-line px-4 py-3 text-ink">
                      {powderDesignation(p.slug) ? unsText(powderDesignation(p.slug)!) : (p.uns ?? "None")}
                    </td>
                    <td className="designation border-b border-line px-4 py-3 text-ink">
                      {powderDesignation(p.slug) ? astmText(p.slug, powderDesignation(p.slug)!) : "None"}
                    </td>
                    <td className="designation border-b border-line px-4 py-3 text-ink">
                      {powderDesignation(p.slug)?.other?.join(", ") ?? "None"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      {/*
        Titanium by form.

        A buyer looking for titanium searches for the form — "titanium sheet
        supplier", "titanium round bar stockist" — before the grade. Each card goes
        to a page that answers for that form: standard, sizes, weight, uses.
      */}
      {category.slug === "titanium" && (
        <Section tone="subtle" className={gallery.length > 0 ? "" : "pt-0"}>
          <h2 className="text-2xl font-bold text-steel-900">Titanium by form</h2>
          <p className="mt-2 max-w-3xl text-muted">
            We supply titanium as sheet, plate and round bar, and as titanium powder for
            additive manufacturing. Choose the form for its standard, sizes, weight
            chart and the grades that come in it.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TITANIUM_FORM_SLUGS.map((slug) => {
              const form = TITANIUM_FORMS[slug];
              return (
                <li key={slug}>
                  <Link
                    href={titaniumFormPath(slug)}
                    className="flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-brand-400"
                  >
                    <span className="text-lg font-semibold text-steel-900">{form.plural}</span>
                    <span className="mt-1 text-sm text-muted">
                      {form.astm} / {form.asme}
                    </span>
                    <span className="mt-3 text-sm leading-relaxed text-muted">
                      {form.whatIs[0].split(". ")[0]}.
                    </span>
                    <span className="mt-4 text-sm font-semibold text-brand-700">View {form.plural.toLowerCase()} →</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/products/metal-powder"
                className="flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-brand-400"
              >
                <span className="text-lg font-semibold text-steel-900">Titanium powder</span>
                <span className="mt-1 text-sm text-muted">Additive manufacturing</span>
                <span className="mt-3 text-sm leading-relaxed text-muted">
                  Gas-atomised and plasma-atomised Ti-6Al-4V and CP Titanium Grade 2 powder, stocked in
                  several particle size cuts.
                </span>
                <span className="mt-4 text-sm font-semibold text-brand-700">View titanium powder →</span>
              </Link>
            </li>
          </ul>
        </Section>
      )}

      {/*
        Grade comparison hub.

        None of the reference sites reviewed has this: each spreads grade data
        across separate pages. One table comparing every grade by UNS, Werkstoff
        number, type and minimum strength answers "which grade?" in one place and
        links each row to its full page — the strongest internal link on the
        category. The condition column matters: Inconel 718's minimums are for the
        aged condition and would mislead beside annealed grades without it.
      */}
      {comparedGrades.length >= 2 && (
        <Section tone="subtle" className={gallery.length > 0 ? "" : "pt-0"}>
          <h2 className="text-2xl font-bold text-steel-900">
            {category.name} grades compared
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Minimum properties from each grade&rsquo;s ASTM standard, in the condition
            shown. Choose a grade for its full specification, chemistry and weight
            chart.
          </p>

          <div className="table-scroll mt-6 rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[58rem] border-collapse text-left text-sm">
              <caption className="sr-only">
                {category.name} grades compared by designation, type and minimum mechanical properties
              </caption>
              <thead>
                <tr className="border-b border-line bg-surface-subtle">
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Grade</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">UNS</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Werkstoff Nr.</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Type</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Tensile min (MPa)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Yield min (MPa)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Condition</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Density (g/cm³)</th>
                </tr>
              </thead>
              <tbody>
                {comparedGrades.map((product, i) => {
                  const std = MATERIAL_STANDARDS[product.slug];
                  return (
                    <tr key={product.slug} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
                      <th scope="row" className="border-b border-line px-4 py-3">
                        <Link
                          href={productPath(product)}
                          className="font-semibold text-brand-700 hover:underline"
                        >
                          {product.name}
                        </Link>
                      </th>
                      <td className="designation border-b border-line px-4 py-3 text-ink">{std.uns}</td>
                      <td className="designation border-b border-line px-4 py-3 text-ink">{std.werkstoff ?? "None"}</td>
                      <td className="border-b border-line px-4 py-3 text-muted">{std.type}</td>
                      <td className="designation border-b border-line px-4 py-3 text-ink">{std.mechanical?.tensileMpa ?? "n/a"}</td>
                      <td className="designation border-b border-line px-4 py-3 text-ink">{std.mechanical?.yieldMpa ?? "n/a"}</td>
                      <td className="border-b border-line px-4 py-3 text-muted">{std.mechanical?.condition ?? std.noMechanicalReason ?? "Depends on heat treatment"}</td>
                      <td className="designation border-b border-line px-4 py-3 text-ink">{std.densityGcm3}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <CtaBand heading={`Not sure which ${category.name.toLowerCase()} grade fits?`}>
            Send the service conditions (medium, temperature, pressure and the
            standard you work to) and we will tell you which grades qualify and
            what we hold.
          </CtaBand>
        </Section>
      )}

      {/*
        Cell-format fitment table, busbars only.

        This is the deliberate point of difference from nickelbusbar.com, which
        indexes the same products by material (pure / plated / custom). Indexing by
        cell format answers the question a pack designer actually arrives with, so
        the two sites rank for different queries instead of competing. See
        ARCHITECTURE.md §0 and the note in src/lib/specs.ts.
      */}
      {category.slug === "busbars" && (
        <Section tone="subtle" className="pt-0">
          <h2 className="text-2xl font-bold text-steel-900">
            Find the strip for your cell
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            Nickel strip is punched to a centre distance, and that is what has to
            match your pack layout. Sizes below are formats we have produced.
            We can make tooling outside this range. Just send the drawing.
          </p>

          <div className="table-scroll mt-6 rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
              <caption className="sr-only">
                Nickel strip fitment by lithium-ion cell format
              </caption>
              <thead>
                <tr className="border-b border-line bg-surface-subtle">
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Cell format</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Centre distance (mm)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Width (mm)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Thickness (mm)</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Parallel</th>
                  <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Form</th>
                </tr>
              </thead>
              <tbody>
                {BATTERY_STRIP_FITMENT.map((fit, i) => (
                  <tr key={fit.format} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
                    <th scope="row" className="border-b border-line px-4 py-3">
                      <span className="designation font-semibold text-steel-900">{fit.format}</span>
                      <span className="mt-0.5 block text-xs font-normal text-muted">
                        {fit.variants} size{fit.variants === 1 ? "" : "s"} produced
                      </span>
                    </th>
                    <td className="designation border-b border-line px-4 py-3 text-ink">{fit.cellDiameterMm}</td>
                    <td className="designation border-b border-line px-4 py-3 text-ink">{fit.widthMm}</td>
                    <td className="designation border-b border-line px-4 py-3 text-ink">{fit.thicknessMm}</td>
                    <td className="border-b border-line px-4 py-3 text-muted">{fit.configurations.join(", ")}</td>
                    <td className="border-b border-line px-4 py-3 text-muted">{fit.forms.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {BATTERY_STRIP_FITMENT.map((fit) => (
              <div key={fit.format} className="rounded-md border border-line bg-surface p-4">
                <h3 className="designation font-semibold text-steel-900">
                  {fit.format} patterns
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {fit.patterns.join(" · ")}
                </p>
              </div>
            ))}
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              STRIP_PATTERN_PHOTOS.hType, STRIP_PATTERN_PHOTOS.zigZag,
              STRIP_PATTERN_PHOTOS.fuse, STRIP_PATTERN_PHOTOS.plain,
            ].map((photo) => (
              <li key={photo.src} className="relative aspect-4/3 overflow-hidden rounded-md border border-line bg-surface">
                <Image
                  src={assetPath(photo.thumb)}
                  alt={photo.alt}
                  {...boxProps(photo.thumb)}
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-3xl text-muted">
            Minimum order {STRIP_MOQ}.{" "}
            <Link href="/products/nickel-strip-patterns" className="font-medium text-brand-700 underline">
              Compare the strip patterns, thicknesses and prices
            </Link>
          </p>
        </Section>
      )}

      {subcategories.length > 0 && (
        <Section tone="subtle" className="pt-0">
          <h2 className="text-2xl font-bold text-steel-900">{category.name} alloy families</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subcategories.map((sub) => (
              <Card
                key={sub.slug}
                href={`/products/${sub.slug}`}
                title={sub.name}
                description={sub.summary}
                image={categoryImage(sub.slug)}
              />
            ))}
          </div>
        </Section>
      )}

      <Section tone={subcategories.length > 0 ? "default" : "subtle"}>
        <h2 className="text-2xl font-bold text-steel-900">
          {category.name} grades we supply
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          {isPowder
            ? "Supplied as powder in particle size cuts to suit your process, subject to grade and current stock."
            : `Supplied in ${PRODUCT_FORMS.join(", ").toLowerCase()}, subject to grade and current stock.`}
        </p>

        {products.length === 0 ? (
          <p className="mt-8 rounded-md border border-line bg-surface px-4 py-6 text-muted">
            Grades in this category are being added. In the meantime,{" "}
            <Link href="/request-quote" className="font-semibold text-brand-700 hover:underline">
              send us your requirement
            </Link>{" "}
            and we will tell you what we can supply.
          </p>
        ) : (
          <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.slug}>
                <Link
                  href={productPath(product)}
                  className="flex items-center justify-between gap-3 rounded-md border border-line px-4 py-3 text-sm transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                >
                  <span className="font-medium text-steel-900">{product.name}</span>
                  {unsBadge(product.slug, product.uns) && <Designation>{unsBadge(product.slug, product.uns)}</Designation>}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {linkedPowders.length > 0 && (
          <p className="mt-6 max-w-3xl text-sm text-muted">
            Also supplied as metal powder for additive manufacturing:{" "}
            {linkedPowders.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ", "}
                <Link href={productPath(p)} className="font-semibold text-brand-700 hover:underline">
                  {p.name}
                </Link>
              </span>
            ))}
            .
          </p>
        )}

        {category.slug === "stainless-steel" && <Ss316lPowder />}

        <CtaBand
          heading={isPowder ? "Tell us the grade, particle size and quantity" : "Tell us the grade, size and quantity"}
          action="Get a quote"
          href="#enquire"
        >
          {isPowder
            ? "Ex-stock and against order, despatched from Mumbai across India and exported worldwide."
            : "Ex-stock and against order, cut to size, despatched from Mumbai across India and exported worldwide."}
        </CtaBand>
      </Section>

      <Section>
        <h2 className="text-2xl font-bold text-steel-900">
          Common questions about {category.name}
        </h2>
        <dl className="mt-6 max-w-3xl">
          {faqs.map((faq) => (
            <div key={faq.question} className="border-b border-line py-5 first:border-t">
              <dt className="font-semibold text-steel-900">{faq.question}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* The target of every "#enquire" button above. */}
      <Section tone="dark" id="enquire" className="scroll-mt-20 md:scroll-mt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <SectionHeading
            tone="dark"
            eyebrow="Get pricing"
            title={`Enquire about ${category.name}`}
            description={
              isPowder
                ? "Tell us the alloy, the process, the particle size cut and the quantity. We will confirm availability and price."
                : "Tell us the grade, form, size and quantity. We will confirm availability and price."
            }
          />
          <div>
            {isPowder ? (
              // The full form, not the two-field one: a powder enquiry is useless without the
              // process and the application, and the email to sales carries both.
              <div className="rounded-lg bg-surface p-6">
                <QuoteForm
                  productName={category.name}
                  kind="product_enquiry"
                  applicationOptions={POWDER_APPLICATIONS}
                />
              </div>
            ) : (
              <QuickEnquiry tone="dark" productName={category.name} />
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
