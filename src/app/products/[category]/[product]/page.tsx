import type { Metadata } from "next";
import { assetPath } from "@/lib/build-mode";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { gradeAnswer } from "@/lib/answers";
import { BAR_FINISHES, hasBarForm } from "@/lib/bar-finishes";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand, StickyEnquiryBar } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { DataTable, PageSection } from "@/components/spec-blocks";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { Reviewed } from "@/components/reviewed";
import {
  ButtonLink, Designation, Section, SectionHeading, SpecTable,
} from "@/components/ui";
import {
  getCategories, getCategory, getProduct, getProducts,
  getProductsByCategory, productPath,
} from "@/lib/data";
import {
  formsFromStandards, searchNames, withAsmeEquivalents,
} from "@/lib/designations";
import { boxProps, designPhotos, photoCaption, productPhotos } from "@/lib/images";
import { industriesForGrade } from "@/lib/industries";
import { barWeights, materialStandard, plateWeights, tensileKsi, yieldKsi } from "@/lib/material-standards";
import {
  breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph, productSchema,
  speakableSchema,
} from "@/lib/seo";
import { fitTitle, supplierTitles } from "@/lib/seo-title";
import { PRODUCT_SEO } from "@/lib/seo-pages";
import { PowderSections } from "@/components/powder-sections";
import { PowderShowcase } from "@/components/powder-showcase";
import { PowderOrderNote } from "@/components/powder-order-note";
import {
  stripAbout, stripCaption, stripCatalogueUrl, stripDesignsTitle, STRIP_DESPATCH, STRIP_MOQ, STRIP_PURITY, STRIP_SLUGS,
} from "@/lib/strip-data";
import { POWDER_MOQ } from "@/lib/powder-buyers";
import { astmText, powderDesignation, unsBadge, unsText } from "@/lib/powder-designations";
import { TrademarkNotice } from "@/components/trademark-notice";
import { powderSheet } from "@/lib/powder-datasheets";
import { gradeSpec } from "@/lib/specs";
import {
  CERTIFICATIONS, FAMILY_SALE_FORMS, PRODUCT_FORMS, PROCESSING, SITE, SUPPLY_ROLES, trademarkMarks, updatedOn,
} from "@/lib/site";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";

type Params = { params: Promise<{ category: string; product: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({
    category: p.categorySlug,
    product: p.slug,
  }));
}

/**
 * One description generator for both the meta description and the page intro, so
 * the snippet Google shows and the sentence the buyer reads cannot drift apart.
 *
 * Where we know the forms actually stocked, they go in the sentence: buyers search
 * "Grade 5 titanium plate", not "Grade 5 titanium". The forms are read from the
 * size data rather than hardcoded, so the claim can never outrun the stock file.
 */
/** Categories the company makes itself (nickel strips and busbars). */
const MANUFACTURED_CATEGORIES = new Set(["busbars"]);

function describe(
  name: string,
  uns: string | null,
  forms: string[],
  standards: string[],
  categorySlug: string,
): string {
  const made = MANUFACTURED_CATEGORIES.has(categorySlug);
  const powder = categorySlug === "metal-powder";
  // Not repeated where the name already carries it: "Duplex 2205 (S31803) (UNS S31803)".
  const unsPart = uns && !name.includes(uns) ? ` (UNS ${uns})` : "";
  // Two forms from a stock-derived list: listing all five produced "in sheet,
  // plate, sheet (2b finish), cold rolled, coil", which reads badly and pushes the
  // useful part of the description past the SERP cutoff. A confirmed list of
  // three or fewer is clean, so it is used whole.
  const shown = forms.length <= 3 ? forms : forms.slice(0, 2);
  const formPart =
    shown.length > 0
      ? ` in ${
          shown.length > 1
            ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`
            : shown[0]
        }`.toLowerCase()
      : "";
  const standardPart = standards.length > 0 ? ` to ${standards[0]}` : "";
  // A powder's "forms" are the additive-manufacturing processes it suits, which do
  // not read as a product form, so it is described by what it is.
  const kind = powder
    ? /nanopowder/i.test(name)
      ? ", ceramic nanopowder for composites and coatings"
      : ", gas or plasma atomised powder for 3D printing"
    : formPart;
  // The powder line is recent, so it does not borrow the company's founding year;
  // see the note above POWDER_PSD in specs.ts.
  const since = powder ? "" : ` since ${SITE.foundedYear}`;
  const base = `${name}${unsPart}${kind}${standardPart} from ${SITE.name}, ${made ? "manufacturer and supplier" : "supplier and stockist"} in Mumbai${since}.`;
  // The longest closing line that keeps the description inside the 160 characters
  // a result shows, rather than letting a long grade name cut it off mid-sentence.
  const tail = [" Request current sizes and stock.", " Request sizes and stock.", " Request an offer."].find(
    (t) => base.length + t.length <= 160,
  );
  return base + (tail ?? "");
}

/**
 * The forms to name for a grade: the family's confirmed sale forms where the
 * business has given them (see FAMILY_SALE_FORMS), otherwise the distinct forms
 * the product file has size data for, in listed order.
 */
function stockedForms(slug: string, categorySlug: string): string[] {
  const confirmed = FAMILY_SALE_FORMS[categorySlug];
  if (confirmed) return [...confirmed];
  const spec = gradeSpec(slug);
  if (!spec) return [];
  return [...new Set(spec.sizes.map((s) => s.form))];
}

/**
 * The form words used in the title and H1.
 *
 * `seoForm: null` opts a grade out, because its size rows hold something other
 * than a product form (powder rows hold the AM process). A form the name already
 * carries is never repeated: "Plain Nickel Strip Strip" is the bug this prevents.
 */
function headlineForms(
  name: string,
  slug: string,
  forms: string[],
  categorySlug: string,
): string[] {
  // A confirmed list is already the headline: no filtering of processing routes,
  // no cap at two.
  if (FAMILY_SALE_FORMS[categorySlug]) {
    return forms.filter((f) => !name.toLowerCase().includes(f.toLowerCase()));
  }
  const spec = gradeSpec(slug);
  if (spec && "seoForm" in spec) {
    return spec.seoForm ? [spec.seoForm] : [];
  }
  return [
    ...new Set(
      forms
        // "Cold rolled" and "Hot rolled" are processing routes, not forms a buyer
        // searches for; "Sheet (2B finish)" is a finish of a form already listed.
        .filter((f) => !/rolled/i.test(f))
        .map((f) => f.replace(/\s*\(.*\)$/, "")),
    ),
  ]
    .filter((f) => !name.toLowerCase().includes(f.toLowerCase()))
    .slice(0, 2);
}

/**
 * Title: [grade] + [form] + Supplier & Stockist + Mumbai, India.
 *
 * Every ranking reference page reviewed converges on grade + form + role +
 * location. The richest variant that fits the budget wins; see seo-title.ts.
 */
function titleFor(name: string, slug: string, forms: string[], categorySlug: string): string {
  const all = headlineForms(name, slug, forms, categorySlug);
  const [primary] = all;
  // The governing standard is part of how a buyer searches ("inconel 625 astm
  // b443"), and it is what the page's spec table is built on, so it earns a place
  // in the title wherever the budget allows. "ASTM B443 / ASME SB-443" is reduced
  // to its first half.
  const standard = gradeSpec(slug)?.standards?.[0]?.split(" / ")[0];
  const withStandard = standard
    ? [
        ...(primary ? [`${name} ${primary} ${standard} Stockist in Mumbai`] : []),
        `${name} ${standard} Stockist in Mumbai, India`,
      ]
    : [];

  // Where the family has a confirmed list, lead with every form: the grade page is
  // one buyers reach from "titanium grade 2 round bar" as readily as from "...
  // sheet", and a title naming one form leaves the others to the body copy.
  // "Mumbai" is kept ahead of "Supplier" — see seo-title.ts for the order.
  const multi =
    FAMILY_SALE_FORMS[categorySlug] && all.length > 1
      ? [`${name} ${joinForms(all)} Stockist in Mumbai`, `${name} ${joinForms(all)} Stockist India`]
      : [];

  // Powder is searched as "<alloy> powder for 3D printing", with the standard.
  if (categorySlug === "metal-powder") {
    // A ceramic nanopowder is not searched as 3D-printing powder.
    if (/nanopowder/i.test(name)) {
      return fitTitle([`${name} Supplier in Mumbai, India`, `${name}, Mumbai`]);
    }
    const bare = name.replace(/ Metal Powder$/i, "").replace(/ Powder$/i, "");
    return fitTitle([
      standard ? `${bare} Powder for 3D Printing | ${standard} | Mumbai` : null,
      `${bare} Powder for 3D Printing, Mumbai`,
      standard ? `${name} ${standard} Supplier in India` : null,
      `${name} Supplier in Mumbai, India`,
    ]);
  }

  // The nickel busbar is the one strip-data page that is searched as a made-to-
  // drawing part with "manufacturer in Mumbai", the same wording as the copper and
  // nickel plated copper busbar pages. Strip searches belong to nickelbusbar.com.
  if (slug === "nickel-busbar") {
    return fitTitle(["Nickel Busbar Manufacturer in Mumbai, India", "Nickel Busbar Manufacturer"]);
  }
  if (STRIP_SLUGS.has(slug)) {
    return fitTitle([`${name}: Supply Enquiries`, name]);
  }

  // Nickel strip and busbars are made here, so they are "manufacturer", not "stockist".
  if (MANUFACTURED_CATEGORIES.has(categorySlug)) {
    return fitTitle([
      `${name} Manufacturer & Supplier in Mumbai`,
      `${name} Manufacturer in Mumbai, India`,
      `${name} Manufacturer in India`,
      `${name} Manufacturer`,
    ]);
  }

  return fitTitle([
    ...multi,
    ...withStandard,
    ...(primary ? supplierTitles(`${name} ${primary}`) : []),
    ...supplierTitles(name),
  ]);
}

/** "Sheet", "Sheet & Plate", "Sheet, Plate & Round Bar". */
function joinForms(forms: string[]): string {
  if (forms.length <= 1) return forms[0] ?? "";
  return `${forms.slice(0, -1).join(", ")} & ${forms[forms.length - 1]}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { product: productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) return {};

  const forms = stockedForms(product.slug, product.categorySlug);
  const spec = gradeSpec(product.slug);
  const photos = productPhotos(product.slug, product.categorySlug);

  const seo = PRODUCT_SEO[product.slug];

  return buildMetadata({
    title: seo ? fitTitle(seo.titles) : titleFor(product.name, product.slug, forms, product.categorySlug),
    description: seo
      ? seo.description
      : product.slug === "nickel-busbar"
        ? `Nickel Busbar to ASTM B162 from ${SITE.name}, manufacturer and supplier in Mumbai since ${SITE.foundedYear}. Made to your drawing. Request an offer.`
        : describe(product.name, product.uns, forms, spec?.standards ?? [], product.categorySlug),
    path: productPath(product),
    ogImage: photos?.scope === "representative" ? null : (photos?.images[0]?.src ?? null),
  });
}

export default async function ProductPage({ params }: Params) {
  const { category: categorySlug, product: productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) notFound();

  // A product has exactly one canonical path, under its own category. Reaching it
  // under any other category — a stale link, or a guess at the URL — redirects
  // rather than 404s, so the link keeps its value and the visitor still lands on
  // the page they wanted. Serving the same content at both would be a duplicate.
  if (product.categorySlug !== categorySlug) {
    permanentRedirect(productPath(product));
  }

  const [category, allCategories, siblings] = await Promise.all([
    getCategory(product.categorySlug),
    getCategories(),
    getProductsByCategory(product.categorySlug),
  ]);

  const categoryName = category?.name ?? "Products";
  const parent = category?.parentSlug
    ? allCategories.find((c) => c.slug === category.parentSlug)
    : null;

  const trail = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    ...(parent ? [{ name: parent.name, path: `/products/${parent.slug}` }] : []),
    { name: categoryName, path: `/products/${product.categorySlug}` },
    { name: product.name, path: productPath(product) },
  ];

  const spec = gradeSpec(product.slug);
  const std = materialStandard(product.slug);
  // Nickel strip and nickel busbar are made here: see strip-data.ts.
  const isStrip = STRIP_SLUGS.has(product.slug);
  const designs = designPhotos(product.slug);
  const isPowder = product.categorySlug === "metal-powder";
  // The company's own datasheet for a powder grade, where there is one. Powder is
  // sold by particle size and checked by a Certificate of Analysis, so it takes the
  // datasheet tables rather than the wrought-product tables (weight charts, mill
  // test certificates, cut-to-size) that do not describe it.
  const sheet = isPowder ? powderSheet(product.slug) : null;
  const photos = productPhotos(product.slug, product.categorySlug);
  const forms = stockedForms(product.slug, product.categorySlug);
  const h1Forms = headlineForms(product.name, product.slug, forms, product.categorySlug);
  const description = describe(product.name, product.uns, forms, spec?.standards ?? [], categorySlug);

  // Every true name for this material — the names buyers actually type. See
  // designations.ts; nothing here is invented to widen the net.
  const alsoCalled = searchNames({
    name: product.name,
    // A powder's "forms" are the AM processes it suits, which are not product forms.
    forms: isPowder ? [] : forms,
    uns: product.uns,
    werkstoff: std?.werkstoff ?? null,
    type: std?.type ?? null,
    alsoKnownAs: spec?.alsoKnownAs ?? null,
    standards: [...(spec?.standards ?? []), ...(std ? [std.specBasis] : [])],
  });
  const industries = industriesForGrade(product.slug);

  // Forms the grade's own standards cover — see designations.ts. Drives both the
  // Forms row and whether bar finishes are worth showing at all.
  const standardForms = formsFromStandards([
    ...(spec?.standards ?? []),
    ...(std ? [std.specBasis] : []),
  ]);
  const showBarFinishes = hasBarForm([...forms, ...standardForms]);

  // The passage an answer engine can quote whole. See answers.ts.
  const answer = gradeAnswer({
    name: product.name,
    uns: product.uns,
    standard: std,
    standards: spec?.standards ?? [],
    forms: isPowder ? [] : isStrip ? ["strip", "coil"] : forms.length > 0 ? forms : standardForms,
    character: spec?.character,
    powder: isPowder,
    made: isStrip,
  });

  // The six grades that follow this one in the category, wrapping round at the end.
  // The list used to be the first six for every page, so the same six grades collected
  // all the links and later ones (Inconel 725, 317L, the nickel-plated busbars) were
  // linked from the category page alone. Walking the list gives every grade the same
  // number of links from its neighbours, which is also what a buyer comparing
  // neighbouring grades wants to see.
  const others = siblings.filter((p) => p.slug !== product.slug);
  const at = Math.max(0, siblings.findIndex((p) => p.slug === product.slug));
  const related = [...others.slice(at), ...others.slice(0, at)].slice(0, 6);

  const designation = isPowder ? powderDesignation(product.slug) : null;

  const specs = [
    { label: "Grade", value: product.grade ?? product.name },
    ...(spec?.alsoKnownAs
      ? [{ label: "Also known as", value: <Designation>{spec.alsoKnownAs}</Designation> }]
      : []),
    ...(designation
      ? [
          { label: "UNS designation", value: <Designation>{unsText(designation)}</Designation> },
          { label: "ASTM", value: <Designation>{astmText(product.slug, designation)}</Designation> },
        ]
      : product.uns
        ? [{ label: "UNS designation", value: <Designation>{product.uns}</Designation> }]
        : []),
    // Standards only appear where we know them for this grade; a generic list
    // across every grade would be a claim we cannot stand behind.
    ...(spec && spec.standards.length > 0
      ? [{
          label: "Standards",
          value: (
            <span className="flex flex-wrap gap-1.5">
              {/* ASTM plus its ASME code equivalent: pressure-vessel buyers order
                  against SB-/SA- numbers, and a page carrying only the ASTM
                  number never reaches them. */}
              {withAsmeEquivalents(spec.standards).map((s) => (
                <Designation key={s}>{s}</Designation>
              ))}
            </span>
          ),
        }]
      : []),
    { label: "Material family", value: categoryName },
    ...(isPowder
      ? [
          {
            label: "Particle size cuts",
            value: sheet
              ? [...new Set(sheet.psd.cuts.map((c) => c.cut.replace(/ \*$/, "")))].join(" · ")
              : "Cut chosen to suit your process",
          },
          { label: "Minimum order", value: POWDER_MOQ },
          { label: "Traceability", value: "Batch Certificate of Analysis with every lot" },
        ]
      : isStrip
      ? [
          { label: "Forms", value: "Strip · Coil" },
          { label: "Purity", value: STRIP_PURITY },
          { label: "Minimum order", value: STRIP_MOQ },
          { label: "Despatch", value: STRIP_DESPATCH },
          { label: "Traceability", value: "Material test certificate on request · made under ISO 9001:2015" },
        ]
      : [
          {
            label: "Forms",
            value:
              forms.length > 0
                ? forms.join(" · ")
                : standardForms.join(" · ") ||
                  // A busbar is a made part, not a mill form: without this the row
                  // listed sheets, pipes and wire on a busbar page.
                  (product.categorySlug === "busbars" ? "Busbar · made to your drawing" : PRODUCT_FORMS.join(" · ")),
          },
          { label: "Processing", value: PROCESSING.join(" · ") },
          { label: "Traceability", value: "Mill test certificate with every order · AS9120:2018 certified" },
        ]),
    {
      label: "Supplied as",
      // Certified vocabulary, not marketing: every role here sits inside the
      // scope of the AS9120 and ISO 9001 certificates. "Manufacturer" is
      // deliberately absent — it is true only of the busbar and sheet-metal
      // work, never of the mill products stocked on this page.
      value: `${isStrip ? "Manufacturer · Supplier · Exporter" : SUPPLY_ROLES.join(" · ")} in ${SITE.address.city}, ${SITE.address.country}`,
    },
    { label: "Availability", value: "Ex-stock and against order, confirmed on enquiry" },
    ...(isPowder || isStrip
      ? []
      : [{ label: "Cut to size", value: PROCESSING.slice(0, 4).join(" · ") + " (no minimum length)" }]),
  ];

  /**
   * On-page contents.
   *
   * Only rendered on pages rich enough to need one. Beyond helping a buyer jump
   * straight to the chemistry table, named in-page anchors are what Google uses
   * to show "jump to" links under a result.
   */
  const toc = [
    { id: "designs", label: "Designs", show: designs.length > 0 },
    { id: "supply", label: "Supply information", show: true },
    { id: "sizes", label: isPowder ? "Particle size cuts" : "Sizes", show: Boolean(spec?.sizes.length) && !sheet },
    { id: "designations", label: "Designations", show: Boolean(sheet) },
    { id: "equivalents", label: "Equivalent grades", show: Boolean(std) },
    { id: "composition", label: "Chemical composition", show: Boolean(std) || Boolean(sheet) },
    { id: "particle-size", label: "Particle size distribution", show: Boolean(sheet) },
    { id: "powder-properties", label: "Powder properties", show: Boolean(sheet) },
    { id: "mechanical", label: "Mechanical properties", show: Boolean(std?.mechanical) },
    { id: "weight", label: "Weight chart", show: Boolean(std) },
    { id: "finishes", label: "Bar surface finishes", show: showBarFinishes },
    { id: "applications", label: "Applications", show: Boolean(spec?.applications.length) },
    { id: "industries", label: "Industries served", show: industries.length > 0 },
    { id: "quality", label: "Inspection & certificates", show: true },
    { id: "faqs", label: "FAQs", show: Boolean(spec?.faqs?.length) },
  ].filter((t) => t.show);

  return (
    <>
      <JsonLd
        json={jsonLdGraph(
          breadcrumbSchema(trail),
          productSchema({
            name: product.name,
            description,
            path: productPath(product),
            category: categoryName,
            uns: product.uns,
            standards: spec?.standards ?? null,
            image: photos?.scope === "representative" ? null : (photos?.images[0]?.src ?? null),
            extraIdentifiers: std?.werkstoff ? [{ name: "Werkstoff Nr.", value: std.werkstoff }] : null,
          }),
          // Only emitted where real FAQs are rendered on the page. Never
          // fabricated to win the rich result.
          ...(spec?.faqs?.length ? [faqSchema(spec.faqs)] : []),
          // Points a voice assistant at the passage worth reading aloud, and
          // states the page's own summary for engines that read the graph
          // rather than the prose.
          speakableSchema(productPath(product), answer, ["#quick-answer"], updatedOn(product.updatedAt).iso),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="min-w-0">
            <SectionHeading
              as="h1"
              eyebrow={`${isStrip ? "Manufacturer & supplier" : "Supplier & stockist"} · ${categoryName}`}
              title={
                h1Forms.length > 0
                  ? `${product.name} ${joinForms(h1Forms)}`
                  : `${product.name} ${MANUFACTURED_CATEGORIES.has(categorySlug) ? "Manufacturer & Supplier" : "Supplier & Stockist"} in ${SITE.address.city}`
              }
              description={description}
            />

            {product.trademarkOwner && (
              <div className="mt-6">
                <TrademarkNotice
                  marks={trademarkMarks(product.trademarkOwner, product.name)}
                  owner={product.trademarkOwner}
                />
              </div>
            )}

            {/*
              Answer first.

              A short, self-contained passage stating what this grade is and what
              it is made to, before any prose. It is what gets lifted into a
              featured snippet or an assistant's answer, and it is marked up as
              speakable for voice results.
            */}
            <div
              id="quick-answer"
              className="mt-6 rounded-lg border-l-4 border-brand-600 bg-surface-subtle px-5 py-4"
            >
              <p className="text-base leading-relaxed text-steel-900">{answer}</p>
            </div>
            <Reviewed updatedAt={product.updatedAt} />

            {spec && (
              <p className="mt-6 text-lg leading-relaxed text-steel-800">
                {spec.character}
              </p>
            )}

            {/*
              Photograph, captioned by what it actually shows. A family photo on a
              grade page says it is representative; it never implies it is this
              grade. See productPhotos in src/lib/images.ts.
            */}
            {isPowder && (
              <PowderShowcase
                slug={product.slug}
                name={product.name}
                grade={product.grade ?? product.name}
                images={photos?.images ?? []}
                caption={photos ? photoCaption(photos.scope, product.name, photos.of, photos.drawn) : null}
              />
            )}
            {isPowder && <PowderOrderNote className="mt-5" />}
            {!isPowder && photos && photos.images.length > 0 && (
              <figure className="mt-8 overflow-hidden rounded-lg border border-line bg-surface">
                <div className={`grid gap-px bg-line ${photos.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {photos.images.map((image, i) => (
                    <div key={image.src} className="relative aspect-4/3 bg-surface">
                      <Image
                        src={photos.images.length > 1 ? image.thumb : image.src}
                        alt={image.alt}
                        {...boxProps(photos.images.length > 1 ? image.thumb : image.src)}
                        priority={i === 0}
                        sizes={photos.images.length > 1 ? "(max-width: 640px) 100vw, 30vw" : "(max-width: 1024px) 100vw, 55vw"}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
                  {isStrip
                    ? stripCaption(product.slug)
                    : photoCaption(photos.scope, product.name)}
                </figcaption>
              </figure>
            )}

            {isStrip && (
              <div className="mt-6 space-y-4 leading-relaxed text-muted">
                {stripAbout(product.slug).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}

            {designs.length > 0 && (
              <PageSection id="designs" title={stripDesignsTitle(product.slug)}>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {designs.map((d) => (
                    <li key={d.photo} className="overflow-hidden rounded-lg border border-line bg-surface">
                      <div className="relative aspect-4/3">
                        <Image
                          src={d.image.thumb}
                          alt={d.image.alt}
                          {...boxProps(`/images/strip/${d.photo}-sm.webp`)}
                          sizes="(max-width: 640px) 100vw, 30vw"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      </div>
                      <div className="border-t border-line px-4 py-3">
                        <h3 className="font-semibold text-steel-900">{d.name}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{d.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </PageSection>
            )}

            {toc.length >= 4 && (
              <nav
                aria-label="On this page"
                className="mt-8 rounded-lg border border-line bg-surface-subtle p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  On this page
                </p>
                <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <PageSection id="supply" title={`${product.name} supply information`}>
              <SpecTable rows={specs} />
              <p className="mt-4 text-sm text-muted">
                {sheet
                  ? `The tables below come from our technical datasheet ${sheet.docId}. The chemistry of the lot supplied is reported on its Certificate of Analysis.`
                  : std
                  ? "The specification tables below give the limits and minimums set by the standard. The chemistry and properties of the actual heat supplied are reported on its mill test certificate."
                  : "Chemical composition, mechanical properties and dimensional tolerances are supplied against the applicable standard with each order. Ask us for the datasheet and test certificate for the exact form and size you need."}
              </p>

              {/*
                The other names this material is ordered under.

                A buyer types "titanium gr 2 round bar", "CP titanium grade 2
                rod" or "ASME SB-348" far more often than our catalogue name.
                Every line is a true designation for this grade, generated from
                data already verified — see designations.ts.
              */}
              {!isStrip && alsoCalled.length > 1 && (
                <div className="mt-6 rounded-md border border-line bg-surface-subtle p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Also specified as
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {alsoCalled.map((name) => (
                      <li
                        key={name}
                        className="rounded border border-line bg-surface px-2.5 py-1 text-sm text-steel-800"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    The same material under the names and designations buyers order
                    it by. Quote any one of them and we will supply against it.
                  </p>
                </div>
              )}

              {/* Titanium is bought by form first: send the buyer to the page that
                  answers for the form, with this grade among its rows. */}
              {product.categorySlug === "titanium" && (
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {product.name} by form
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {TITANIUM_FORM_SLUGS.map((slug) => (
                      <li key={slug}>
                        <Link
                          href={titaniumFormPath(slug)}
                          className="inline-block rounded-md border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:border-brand-400"
                        >
                          {TITANIUM_FORMS[slug].plural}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {isStrip && (
                <p className="mt-6 leading-relaxed text-muted">
                  Patterns, sizes and buying guides are on our nickel strip site,{" "}
                  <a href={stripCatalogueUrl(product.slug)} className="font-medium text-brand-700 underline">
                    nickelbusbar.com
                  </a>
                  .
                </p>
              )}

              <CtaBand heading={isPowder ? `Need ${product.name} in a particular cut?` : `Need ${product.name} in a specific size?`}>
                {isStrip
                  ? `Send the cell format, parallel count, cell distance, thickness and quantity (${STRIP_MOQ} minimum).`
                  : isPowder
                  ? "Send the particle size cut or your machine and process, and the quantity. We will confirm stock and send an offer."
                  : "Send the form, dimensions and quantity. We will confirm stock and what we can cut, and send an offer."}
              </CtaBand>
            </PageSection>

            {/* Powder with a datasheet: designations, chemistry, particle size and
                properties, from powder-datasheets.ts. */}
            {sheet && <PowderSections name={product.name} sheet={sheet} />}

            {/* Size ranges — from the company's own product file, see specs.ts */}
            {spec && spec.sizes.length > 0 && !sheet && (
              <PageSection id="sizes" title={isPowder ? `${product.name} particle size cuts` : `${product.name} sizes`}>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  {isPowder
                    ? "General guidance on which particle size cut suits which process. Send us your machine and process and we will match the cut."
                    : "Size ranges recorded in our own product listings. Stock changes often, so send your requirement and we will check it."}
                </p>
                <DataTable
                  caption={isPowder ? `${product.name} particle size cuts by process` : `${product.name} size ranges by product form, in millimetres`}
                  minWidth="34rem"
                  head={isPowder ? ["Process", "Particle size cut", "Form", "Supplied with"] : ["Form", "Thickness (mm)", "Width (mm)", "Length (mm)"]}
                  rows={spec.sizes.map((s) => [
                    s.form,
                    s.thicknessMm ?? "On request",
                    s.widthMm ?? "On request",
                    s.lengthMm ?? "On request",
                  ])}
                  numeric
                />
              </PageSection>
            )}

            {/*
              Specification tables.

              The published limits of the grade's ASTM standard — the numbers a buyer
              checks a mill certificate against — labelled as such. They describe
              the standard, never a heat we have supplied. See material-standards.ts.
            */}
            {std && (
              <>
                <PageSection id="equivalents" title={`${product.name} equivalent grades`}>
                  <SpecTable
                    rows={[
                      { label: "Grade", value: product.grade ?? product.name },
                      ...(std.uns ? [{ label: "UNS", value: <Designation>{std.uns}</Designation> }] : []),
                      ...(std.werkstoff
                        ? [{ label: "Werkstoff Nr. (DIN)", value: <Designation>{std.werkstoff}</Designation> }]
                        : []),
                      { label: "Alloy type", value: std.type },
                      { label: "Specification", value: std.specBasis },
                      { label: "Density", value: `${std.densityGcm3} g/cm³` },
                    ]}
                  />
                </PageSection>

                <PageSection id="composition" title={`${product.name} chemical composition`}>
                  <DataTable
                    caption={`${product.name} chemical composition limits, weight percent, per ${std.specBasis}`}
                    head={["Element", "Limit (wt %)"]}
                    rows={std.chemistry.map((c) => [c.element, c.limit])}
                    numeric
                  />
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    {std.specBasis} limits. Maximum unless a range or a minimum is
                    shown.{std.chemistryNote ? ` ${std.chemistryNote}` : ""} Actual
                    heat chemistry is reported on the mill test certificate.
                  </p>
                </PageSection>

                {std.mechanical && (
                  <PageSection id="mechanical" title={`${product.name} mechanical properties`}>
                    <DataTable
                      caption={`${product.name} minimum mechanical properties, ${std.mechanical.condition.toLowerCase()}`}
                      head={["Property", `Minimum (${std.mechanical.condition.toLowerCase()})`]}
                      rows={[
                        ["Tensile strength", `${std.mechanical.tensileMpa} MPa (${tensileKsi(std.mechanical)} ksi)`],
                        ["Yield strength (0.2% offset)", `${std.mechanical.yieldMpa} MPa (${yieldKsi(std.mechanical)} ksi)`],
                        ["Elongation", `${std.mechanical.elongationPct} %`],
                      ]}
                      numeric
                    />
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Minimum values required by {std.specBasis} in the stated
                      condition. Tested values for the heat supplied appear on the mill
                      test certificate.
                    </p>
                  </PageSection>
                )}

                <PageSection id="weight" title={`${product.name} weight chart`}>
                  <p className="-mt-2 mb-4 text-sm text-muted">
                    Theoretical weight from the nominal density of {std.densityGcm3}{" "}
                    g/cm³. Useful for freight and costing estimates; it is not a stock
                    list, and actual weight varies within dimensional tolerance.{" "}
                    <Link
                      href={`/weight-calculator?grade=${product.slug}`}
                      rel="nofollow"
                      className="font-semibold text-brand-700 underline"
                    >
                      Calculate the weight of your size
                    </Link>
                  </p>
                  <div className="grid gap-6 xl:grid-cols-2">
                    <DataTable
                      caption={`${product.name} sheet and plate theoretical weight`}
                      head={[
                        "Thickness (mm)",
                        "kg / m²",
                        ...(std.sheetFormatMm
                          ? [`kg / ${std.sheetFormatMm.width} × ${std.sheetFormatMm.length} sheet`]
                          : []),
                      ]}
                      rows={plateWeights(std.densityGcm3, std.sheetFormatMm).map((w) => [
                        String(w.thicknessMm),
                        w.kgPerM2.toFixed(2),
                        ...(w.kgPerSheet !== null ? [w.kgPerSheet.toFixed(1)] : []),
                      ])}
                      numeric
                    />
                    <DataTable
                      caption={`${product.name} round bar theoretical weight`}
                      head={["Bar diameter (mm)", "kg / metre"]}
                      rows={barWeights(std.densityGcm3).map((w) => [
                        String(w.diameterMm),
                        String(w.kgPerM),
                      ])}
                      numeric
                    />
                  </div>
                </PageSection>
                <CtaBand
                  heading="Ordering against a specification?"
                  action="Ask for the certificate"
                >
                  Tell us the standard and condition you need and we will confirm
                  the mill test certificate available for the heat in stock.
                </CtaBand>
              </>
            )}

            {/*
              Bar surface finishes.

              Reference data, not a stock list: which finishes exist in a given
              grade and diameter depends on the mill, so the section asks rather
              than claims. See bar-finishes.ts.
            */}
            {showBarFinishes && (
              <PageSection id="finishes" title={`${product.name} bar surface finishes`}>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  Round bar is quoted by finish as well as by diameter, and the
                  finish changes both the surface and how closely the diameter is
                  held. These are the standard designations. Tell us which you
                  need and we will confirm what is available in this grade and size.
                </p>
                <DataTable
                  caption={`Standard surface finish designations for ${product.name} round bar`}
                  head={["Code", "Finish", "How it is produced", "What you get"]}
                  rows={BAR_FINISHES.map((finish) => [
                    finish.code,
                    finish.name,
                    finish.route,
                    finish.character,
                  ])}
                  minWidth="46rem"
                />
                <CtaBand
                  heading="Need a specific finish or diameter tolerance?"
                  action="Ask about finish"
                >
                  Say which finish and tolerance the part needs (ground for a
                  bearing fit, peeled for machining) and we will confirm what we
                  can supply.
                </CtaBand>
              </PageSection>
            )}

            {/* Applications — "where is this grade used" is a real query */}
            {spec && spec.applications.length > 0 && (
              <PageSection id="applications" title={`${product.name} applications`}>
                <dl className="grid gap-4 sm:grid-cols-2">
                  {spec.applications.map((app) => (
                    <div
                      key={app.sector}
                      className="rounded-md border border-line bg-surface-subtle p-4"
                    >
                      <dt className="font-semibold text-steel-900">{app.sector}</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                        {app.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </PageSection>
            )}

            {/*
              Industries served, with the reason written once on the industry
              page and reused here. Links both ways so a buyer who arrived on a
              grade can reach the industry page, and the other way round.
            */}
            {industries.length > 0 && (
              <PageSection id="industries" title={`Industries that specify ${product.name}`}>
                <ul className="grid gap-3">
                  {industries.map((industry) => (
                    <li
                      key={industry.slug}
                      className="rounded-md border border-line bg-surface p-4"
                    >
                      <Link
                        href={`/industries/${industry.slug}`}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        {industry.titleSubject}
                      </Link>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {industry.why}
                      </p>
                    </li>
                  ))}
                </ul>
              </PageSection>
            )}

            {/*
              Inspection and certification.

              Only what the certificates on file actually say, with the PDFs
              linked so a QA department can read the original rather than trust
              this page. Nothing is claimed about testing we have not confirmed
              we arrange — the section asks instead.
            */}
            <PageSection id="quality" title={`${product.name} inspection & test certificates`}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {CERTIFICATIONS.filter((c) => c.certificateNumber).map((cert) => (
                  <li key={cert.name} className="rounded-md border border-line bg-surface p-4">
                    <p className="font-semibold text-steel-900">{cert.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{cert.relevance}</p>
                    <a
                      href={assetPath(cert.documentPath)}
                      className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline"
                    >
                      Download certificate (PDF)
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {isPowder
                  ? "Powder is supplied with a batch Certificate of Analysis reporting the chemistry for the lot you receive. "
                  : "Material is supplied with its mill test certificate, reporting the chemistry and mechanical properties of the heat you receive. The limits in the tables above are checked against it. "}
                If your order needs third-party inspection, additional testing or a
                specific certificate type, say so with the enquiry and we will
                confirm what we can arrange before you order.
              </p>
              <p className="mt-3 text-sm">
                <Link href="/quality" className="font-semibold text-brand-700 hover:underline">
                  See all certifications and the quality process →
                </Link>
              </p>
            </PageSection>

            {/* FAQs — real buyer questions, and the source of the FAQPage schema */}
            {spec?.faqs && spec.faqs.length > 0 && (
              <PageSection id="faqs" title={`Common questions about ${product.name}`}>
                <dl>
                  {spec.faqs.map((faq) => (
                    <div key={faq.question} className="border-b border-line py-5 first:border-t">
                      <dt className="font-semibold text-steel-900">{faq.question}</dt>
                      <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
                    </div>
                  ))}
                </dl>
              </PageSection>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#enquire">Request an Offer</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Ask a technical question
              </ButtonLink>
            </div>
          </div>

          {/*
            Two routes to an enquiry, in order of effort.

            The two-field CTA comes first because most buyers want a price and a
            callback, not a form. The detailed form stays one click away for the
            buyer who already knows the grade, size and tolerance they need.
          */}
          <div id="enquire" className="lg:sticky lg:top-24">
            <QuickEnquiry
              productName={product.name}
              productSlug={product.slug}
            />

            <div className="mt-4 rounded-lg border border-line p-5">
              <h2 className="text-base font-semibold text-steel-900">
                Know your exact specification?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Send the grade, form, dimensions and quantity and we will send an offer
                against it directly.
              </p>
              <Link
                href="/request-quote"
                className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline"
              >
                Send a detailed enquiry →
              </Link>
            </div>

            <div className="mt-4 flex flex-col gap-2 rounded-lg bg-surface-subtle p-5 text-sm">
              <p className="font-semibold text-steel-900">Or call us directly</p>
              {SITE.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  data-analytics="phone_click"
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {phone}
                </a>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="subtle">
          <h2 className="text-2xl font-bold text-steel-900">
            Related grades in {categoryName}
          </h2>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={productPath(item)}
                  className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-4 py-3 text-sm transition-colors hover:border-brand-300"
                >
                  <span className="font-medium text-steel-900">{item.name}</span>
                  {unsBadge(item.slug, item.uns) && <Designation>{unsBadge(item.slug, item.uns)}</Designation>}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link
              href={`/products/${product.categorySlug}`}
              className="font-semibold text-brand-700 hover:underline"
            >
              See the full {categoryName} range
            </Link>
          </p>
        </Section>
      )}

      <StickyEnquiryBar label={product.name} />
    </>
  );
}
