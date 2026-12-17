import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand, StickyEnquiryBar } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { DataTable, PageSection } from "@/components/spec-blocks";
import { Designation, Section, SectionHeading, SpecTable } from "@/components/ui";
import { BAR_FINISHES } from "@/lib/bar-finishes";
import { getProducts, productPath } from "@/lib/data";
import { titaniumFormPhotos } from "@/lib/images";
import { industriesForGrade } from "@/lib/industries";
import {
  barWeights, materialStandard, plateWeights, tensileKsi, yieldKsi,
} from "@/lib/material-standards";
import {
  breadcrumbSchema, buildMetadata, faqSchema, itemListSchema, jsonLdGraph, speakableSchema,
} from "@/lib/seo";
import { FORM_SEO } from "@/lib/seo-pages";
import { fitTitle, supplierTitles } from "@/lib/seo-title";
import { Reviewed } from "@/components/reviewed";
import { CERTIFICATIONS, PROCESSING, SITE, SUPPLY_ROLES, updatedOn } from "@/lib/site";
import {
  gradesForForm, minTensile, MM_PER_INCH, TITANIUM_FORMS, titaniumFormPath,
  WEIGHT_REFERENCE, WEIGHT_THICKNESSES_MM, type TitaniumForm,
} from "@/lib/titanium-forms";

/**
 * The page for one titanium form — sheet, plate or round bar.
 *
 * Built from data, not hand-written three times: the grade table comes from the
 * standards data, the size table from the company's own product file, and the
 * weight chart from density. Only the prose in titanium-forms.ts is per-form, so
 * a figure cannot disagree between this page and the grade pages it links to.
 *
 * Section order follows what a buyer is trying to settle, top to bottom: what is
 * it, which grade, which sizes, which finish, to what standard, how heavy, what
 * for, how do I order. The answer comes first so a snippet or assistant can lift
 * it whole.
 */

const fmt = (n: number, dp: number) => n.toFixed(dp);

export function titaniumFormMetadata(form: TitaniumForm): Metadata {
  return buildMetadata({
    title: fitTitle(FORM_SEO[form.slug]?.titles ?? supplierTitles(form.plural)),
    description: FORM_SEO[form.slug]?.description ?? form.metaDescription,
    path: titaniumFormPath(form.slug),
    ogImage: titaniumFormPhotos(form.slug)?.images[0]?.src ?? null,
  });
}

export function titaniumFormAnswer(form: TitaniumForm): string {
  const gr2 = minTensile("titanium-grade-2");
  const gr5 = minTensile("titanium-grade-5");
  const strengths =
    gr2 && gr5
      ? ` The standard sets a minimum tensile strength of ${gr2} MPa for Grade 2 and ${gr5} MPa for Grade 5.`
      : "";
  return (
    `${form.singular} is ${form.answerLead}. It is supplied to ${form.astm} (${form.asme}) ` +
    `in commercially pure and alloy grades.${strengths} ${SITE.name} supplies it from ` +
    `${SITE.address.city}, India, from stock and against order, cut to size, with the ` +
    `mill test certificate for the heat supplied.`
  );
}

export async function TitaniumFormPage({ form }: { form: TitaniumForm }) {
  const products = await getProducts();
  const byslug = new Map(products.map((p) => [p.slug, p]));
  const isBar = form.slug === "titanium-round-bars";
  const path = titaniumFormPath(form.slug);

  const rows = gradesForForm(form);
  const listedSizes = rows.filter((r) => r.sizes.length > 0);
  const answer = titaniumFormAnswer(form);

  const cp = materialStandard(WEIGHT_REFERENCE.cp.slug)!;
  const alloy = materialStandard(WEIGHT_REFERENCE.alloy.slug)!;
  const sheetFormat = cp.sheetFormatMm;

  const photoSet = titaniumFormPhotos(form.slug);
  const photos = photoSet?.images ?? [];

  // Industries that specify any titanium grade, with the grades that name them.
  const industryMap = new Map<string, { slug: string; title: string; why: string }>();
  for (const row of rows) {
    for (const hit of industriesForGrade(row.slug)) {
      if (!industryMap.has(hit.slug)) {
        industryMap.set(hit.slug, { slug: hit.slug, title: hit.titleSubject, why: hit.why });
      }
    }
  }
  const industries = [...industryMap.values()];

  const trail = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Titanium & Titanium Alloys", path: "/products/titanium" },
    { name: form.plural, path },
  ];

  const otherForms = Object.values(TITANIUM_FORMS).filter((f) => f.slug !== form.slug);

  const toc = [
    { id: "what-is", label: `What is titanium ${form.word}?` },
    { id: "grades", label: "Grades" },
    ...(isBar ? [] : [{ id: "sizes", label: "Sizes" }]),
    { id: isBar ? "finishes" : "types", label: isBar ? "Finishes" : "Types and finishes" },
    { id: "specification", label: "Specification" },
    { id: "weight", label: "Weight chart" },
    { id: "advantages", label: "Advantages" },
    { id: "uses", label: "Uses" },
    { id: "quality", label: "Certificates" },
    { id: "order", label: "How to order" },
    { id: "faqs", label: "FAQs" },
  ];

  const thicknesses = WEIGHT_THICKNESSES_MM[form.slug];

  const densityNote = `${cp.densityGcm3} g/cm³ for ${WEIGHT_REFERENCE.cp.label}; ${alloy.densityGcm3} g/cm³ for ${WEIGHT_REFERENCE.alloy.label}`;

  return (
    <>
      <JsonLd
        json={jsonLdGraph(
          breadcrumbSchema(trail),
          faqSchema(form.faqs),
          speakableSchema(path, answer, ["#quick-answer"], updatedOn().iso),
          itemListSchema({
            name: `Titanium grades supplied as ${form.word}`,
            path,
            items: rows
              .map((r) => byslug.get(r.slug))
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((p) => ({ name: p.name, path: productPath(p) })),
          }),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="min-w-0">
            <SectionHeading
              as="h1"
              eyebrow={`${SUPPLY_ROLES.slice(0, 2).join(" & ")} · Titanium`}
              title={FORM_SEO[form.slug]?.h1 ?? `${form.plural} Supplier & Stockist in ${SITE.address.city}, India`}
              description={`${form.plural} to ${form.astm} / ${form.asme} in commercially pure and alloy grades, cut to size, from ${SITE.name}, supplier and stockist since ${SITE.foundedYear}.`}
            />

            {/* Answer first: what a snippet or an assistant can lift whole. */}
            <div
              id="quick-answer"
              className="mt-6 rounded-lg border-l-4 border-brand-600 bg-surface-subtle px-5 py-4"
            >
              <p className="text-base leading-relaxed text-steel-900">{answer}</p>
            </div>
            <Reviewed />

            {photos.length > 0 && (
              <figure className="mt-8 overflow-hidden rounded-lg border border-line bg-surface">
                <div className={`grid gap-px bg-line ${photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {photos.map((image, i) => (
                    <div key={image.src} className="relative aspect-4/3 bg-surface">
                      <Image
                        src={photos.length > 1 ? image.thumb : image.src}
                        alt={image.alt}
                        fill
                        priority={i === 0}
                        sizes="(max-width: 1024px) 100vw, 55vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
                  {photoSet?.caption}
                </figcaption>
              </figure>
            )}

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
                    <a href={`#${item.id}`} className="font-medium text-brand-700 hover:underline">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* ------------------------------------------------------ What is it */}
            <PageSection id="what-is" title={`What is titanium ${form.word}?`}>
              <div className="space-y-4 leading-relaxed text-steel-800">
                {form.whatIs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </PageSection>

            {/* ----------------------------------------------------------- Grades */}
            <PageSection id="grades" title={`${form.plural} by grade`}>
              <p className="-mt-2 mb-4 text-sm text-muted">
                Minimum properties are the limits {form.astm} sets for the annealed
                condition, not values for any heat we supply. Those are on the mill
                test certificate. Select a grade for its full chemistry and weight chart.
              </p>
              <DataTable
                caption={`Titanium grades supplied as ${form.word}, with designations and minimum properties`}
                head={[
                  "Grade", "UNS", "Werkstoff Nr.", "Type", "Tensile min (MPa)", "Yield min (MPa)",
                  ...(isBar ? [] : ["Sizes listed"]),
                ]}
                minWidth="52rem"
                rows={rows.map(({ slug, sizes }) => {
                  const std = materialStandard(slug)!;
                  const product = byslug.get(slug);
                  const mech = std.mechanical;
                  return [
                    product ? (
                      <Link
                        key={slug}
                        href={productPath(product)}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        {product.name}
                      </Link>
                    ) : (
                      slug
                    ),
                    <Designation key="u">{std.uns}</Designation>,
                    std.werkstoff ?? "None",
                    std.type,
                    mech ? `${mech.tensileMpa} (${tensileKsi(mech)} ksi)` : "n/a",
                    mech ? `${mech.yieldMpa} (${yieldKsi(mech)} ksi)` : "n/a",
                    ...(isBar ? [] : [sizes.length > 0 ? "Yes, see below" : "On enquiry"]),
                  ];
                })}
              />
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Grade 6 (Ti-5Al-2.5Sn) is also available on enquiry; its specification
                data is supplied with the quotation.
              </p>
              <CtaBand heading={`Which grade of titanium ${form.word} do you need?`}>
                Send the service conditions (medium, temperature, strength required)
                and we will say which grade fits and what we can supply.
              </CtaBand>
            </PageSection>

            {/* ------------------------------------------------------------ Sizes */}
            {!isBar && (
              <PageSection id="sizes" title={`${form.singular} sizes`}>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  Size ranges recorded in our own product listings, by grade. Availability
                  changes often, so send your requirement and we will confirm what is
                  held, what can be cut, and lead time for anything we do not hold.
                </p>
                <DataTable
                  caption={`${form.singular} sizes recorded in our product listings`}
                  head={["Grade", "Listed as", "Thickness (mm)", "Width (mm)", "Length (mm)"]}
                  minWidth="40rem"
                  numeric
                  rows={listedSizes.flatMap(({ slug, sizes }) =>
                    sizes.map((s) => [
                      byslug.get(slug)?.name ?? slug,
                      s.form,
                      s.thicknessMm ?? "On request",
                      s.widthMm ?? "On request",
                      s.lengthMm ?? "On request",
                    ]),
                  )}
                />
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Thickness tolerance follows the tolerance tables of {form.astm} for the
                  thickness and width ordered. Tell us the tolerance you need and we
                  confirm it before you order.
                </p>
              </PageSection>
            )}

            {/* ------------------------------------------------- Types / finishes */}
            {isBar ? (
              <PageSection id="finishes" title={`${form.singular} surface finishes`}>
                <p className="-mt-2 mb-4 text-sm text-muted">
                  Round bar is quoted by finish as well as by diameter, and the finish
                  changes both the surface and how closely the diameter is held. These
                  are the standard designations. Tell us which you need and we will
                  confirm what is available in the grade and size.
                </p>
                <DataTable
                  caption="Standard surface finish designations for titanium round bar"
                  head={["Code", "Finish", "How it is produced", "What you get"]}
                  rows={BAR_FINISHES.map((f) => [f.code, f.name, f.route, f.character])}
                  minWidth="46rem"
                />
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {form.types.map((t) => (
                    <div key={t.name} className="rounded-md border border-line bg-surface-subtle p-4">
                      <h3 className="font-semibold text-steel-900">{t.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.text}</p>
                    </div>
                  ))}
                </div>
              </PageSection>
            ) : (
              <PageSection id="types" title={`Types of titanium ${form.word} and finishes`}>
                <div className="grid gap-4 sm:grid-cols-3">
                  {form.types.map((t) => (
                    <div key={t.name} className="rounded-md border border-line bg-surface-subtle p-4">
                      <h3 className="font-semibold text-steel-900">{t.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.text}</p>
                    </div>
                  ))}
                </div>
              </PageSection>
            )}

            {/* ---------------------------------------------------- Specification */}
            <PageSection id="specification" title={`Titanium ${form.word} specification`}>
              <SpecTable
                rows={[
                  { label: "Standard", value: (
                    <span className="flex flex-wrap gap-1.5">
                      <Designation>{form.astm}</Designation>
                      <Designation>{form.asme}</Designation>
                    </span>
                  ) },
                  { label: "Covers", value: form.scope },
                  { label: "Grades quoted", value: "1, 2, 3, 4, 5, 6, 7, 9, 12 and 23" },
                  { label: "Condition", value: "Annealed, the condition the tabled minimums apply to" },
                  { label: "Density", value: densityNote },
                  { label: "Cutting", value: `${PROCESSING.join(" · ")}, confirmed per grade and thickness` },
                  { label: "Certificate", value: "Mill test certificate with every order" },
                  { label: "Supplied as", value: `${SUPPLY_ROLES.join(" · ")} in ${SITE.address.city}, ${SITE.address.country}` },
                ]}
              />
              <CtaBand heading="Buying to a specification?" action="Request an Offer">
                Tell us the standard, grade and condition and we will confirm the
                certificate available for the heat in stock.
              </CtaBand>
            </PageSection>

            {/* ------------------------------------------------------------ Weight */}
            <PageSection id="weight" title={`${form.singular} weight chart`}>
              <p className="-mt-2 mb-4 text-sm text-muted">
                Theoretical weight from nominal density ({densityNote}). Useful for freight
                and costing; it is not a stock list, and actual weight varies within
                dimensional tolerance.
              </p>
              {isBar ? (
                <DataTable
                  caption="Titanium round bar theoretical weight per metre by diameter"
                  head={[
                    "Diameter (mm)", "Diameter (in)",
                    `kg / metre, ${WEIGHT_REFERENCE.cp.label}`,
                    `kg / metre, ${WEIGHT_REFERENCE.alloy.label}`,
                  ]}
                  numeric
                  minWidth="34rem"
                  rows={barWeights(cp.densityGcm3).map((w, i) => [
                    String(w.diameterMm),
                    fmt(w.diameterMm / MM_PER_INCH, 3),
                    String(w.kgPerM),
                    String(barWeights(alloy.densityGcm3)[i].kgPerM),
                  ])}
                />
              ) : (
                <DataTable
                  caption={`Titanium ${form.word} theoretical weight by thickness`}
                  head={[
                    "Thickness (mm)", "Thickness (in)",
                    `kg / m², ${WEIGHT_REFERENCE.cp.label}`,
                    `kg / m², ${WEIGHT_REFERENCE.alloy.label}`,
                    ...(sheetFormat
                      ? [`kg per ${sheetFormat.width} × ${sheetFormat.length} (CP / alloy)`]
                      : []),
                  ]}
                  numeric
                  minWidth="40rem"
                  rows={plateWeights(cp.densityGcm3, sheetFormat, thicknesses).map((w, i) => {
                    const a = plateWeights(alloy.densityGcm3, sheetFormat, thicknesses)[i];
                    return [
                      String(w.thicknessMm),
                      fmt(w.thicknessMm / MM_PER_INCH, 3),
                      fmt(w.kgPerM2, 2),
                      fmt(a.kgPerM2, 2),
                      ...(w.kgPerSheet !== null && a.kgPerSheet !== null
                        ? [`${fmt(w.kgPerSheet, 1)} / ${fmt(a.kgPerSheet, 1)}`]
                        : []),
                    ];
                  })}
                />
              )}
            </PageSection>

            {/* -------------------------------------------------------- Advantages */}
            <PageSection id="advantages" title={`Advantages of titanium ${form.word}`}>
              <dl className="grid gap-4 sm:grid-cols-2">
                {form.advantages.map((a) => (
                  <div key={a.title} className="rounded-md border border-line bg-surface-subtle p-4">
                    <dt className="font-semibold text-steel-900">{a.title}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">{a.text}</dd>
                  </div>
                ))}
              </dl>
            </PageSection>

            {/* ------------------------------------------------------------- Uses */}
            <PageSection id="uses" title={`Uses of titanium ${form.word}`}>
              <dl className="grid gap-4 sm:grid-cols-2">
                {form.uses.map((u) => (
                  <div key={u.sector} className="rounded-md border border-line bg-surface p-4">
                    <dt className="font-semibold text-steel-900">{u.sector}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">{u.detail}</dd>
                  </div>
                ))}
              </dl>

              {industries.length > 0 && (
                <>
                  <h3 className="mt-8 text-base font-semibold text-steel-900">
                    Industries that specify titanium
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {industries.map((i) => (
                      <li key={i.slug}>
                        <Link
                          href={`/industries/${i.slug}`}
                          className="inline-block rounded-md border border-line px-3 py-1.5 text-sm font-medium text-brand-700 hover:border-brand-300"
                        >
                          {i.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </PageSection>

            {/* ----------------------------------------------------------- Quality */}
            <PageSection id="quality" title={`${form.singular} test certificates and inspection`}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {CERTIFICATIONS.filter((c) => c.certificateNumber).map((cert) => (
                  <li key={cert.name} className="rounded-md border border-line bg-surface p-4">
                    <p className="font-semibold text-steel-900">{cert.name}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{cert.relevance}</p>
                    <a
                      href={cert.documentPath}
                      className="mt-2 inline-block text-sm font-semibold text-brand-700 hover:underline"
                    >
                      Download certificate (PDF)
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Material is supplied with its mill test certificate, reporting the
                chemistry and mechanical properties of the heat you receive. If your
                order needs third-party inspection, additional testing or a specific
                certificate type, say so with the enquiry and we will confirm what we can
                arrange before you order.
              </p>
            </PageSection>

            {/* ------------------------------------------------------- How to order */}
            <PageSection id="order" title={`How to order titanium ${form.word}`}>
              <p className="-mt-2 mb-4 text-sm leading-relaxed text-muted">
                Tell us the following and we will reply with availability, an offer and a
                lead time. A name and a phone number are enough to start. The rest can
                follow on the call.
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-steel-800">
                {form.orderChecklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                We supply from {SITE.address.city} across India and export worldwide. Our
                importer-exporter code is {SITE.iecCode}; say where the material is going
                and we advise on documentation.
              </p>
              <CtaBand heading={`Request an offer for titanium ${form.word}`} action="Request an Offer">
                Grade, size and quantity is all we need to send an offer.
              </CtaBand>
            </PageSection>

            {/* -------------------------------------------------------------- FAQs */}
            <PageSection id="faqs" title={`Common questions about ${form.singular.toLowerCase()}`}>
              <dl>
                {form.faqs.map((faq) => (
                  <div key={faq.question} className="border-b border-line py-5 first:border-t">
                    <dt className="font-semibold text-steel-900">{faq.question}</dt>
                    <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </PageSection>

            {/* ----------------------------------------------------------- Related */}
            <PageSection id="related" title="Titanium by form and by grade">
              <div className="flex flex-wrap gap-2">
                {otherForms.map((f) => (
                  <Link
                    key={f.slug}
                    href={titaniumFormPath(f.slug)}
                    className="rounded-md border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:border-brand-400"
                  >
                    {f.plural}
                  </Link>
                ))}
                <Link
                  href="/products/metal-powder"
                  className="rounded-md border border-brand-200 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 hover:border-brand-400"
                >
                  Titanium powder
                </Link>
                {rows.map(({ slug }) => {
                  const p = byslug.get(slug);
                  return p ? (
                    <Link
                      key={slug}
                      href={productPath(p)}
                      className="rounded-md border border-line px-3 py-1.5 text-sm font-medium text-steel-800 hover:border-brand-300 hover:text-brand-700"
                    >
                      {p.name}
                    </Link>
                  ) : null;
                })}
              </div>
              <p className="mt-6">
                <Link href="/products/titanium" className="font-semibold text-brand-700 hover:underline">
                  See the full titanium range
                </Link>
              </p>
            </PageSection>
          </div>

          {/* Two routes to an enquiry, in order of effort. */}
          <div id="enquire" className="lg:sticky lg:top-24">
            <QuickEnquiry productName={form.plural} />

            <div className="mt-4 rounded-lg border border-line p-5">
              <h2 className="text-base font-semibold text-steel-900">Know your exact specification?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Send the grade, dimensions and quantity and we will send an offer against it.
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

      <StickyEnquiryBar label={form.plural} />
    </>
  );
}
