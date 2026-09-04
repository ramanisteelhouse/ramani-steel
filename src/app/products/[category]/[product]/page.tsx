import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuickEnquiry } from "@/components/quick-enquiry";
import {
  ButtonLink, Designation, Notice, Section, SectionHeading, SpecTable,
} from "@/components/ui";
import {
  getCategories, getCategory, getProduct, getProducts,
  getProductsByCategory, productPath,
} from "@/lib/data";
import {
  breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph, productSchema,
} from "@/lib/seo";
import { gradeSpec } from "@/lib/specs";
import { PRODUCT_FORMS, PROCESSING, SITE } from "@/lib/site";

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
function describe(
  name: string,
  uns: string | null,
  categoryName: string,
  forms: string[],
): string {
  const unsPart = uns ? ` (UNS ${uns})` : "";
  // Two forms only. Listing all five produced "in sheet, plate, sheet (2b
  // finish), cold rolled, coil", which reads badly and pushes the useful part of
  // the description past the SERP cutoff.
  const formPart =
    forms.length > 0 ? ` in ${forms.slice(0, 2).join(" and ").toLowerCase()}` : "";
  return `${name}${unsPart}${formPart} from ${SITE.name}, importer and stockholder in Mumbai since ${SITE.foundedYear}. Request current sizes, stock and pricing.`;
}

/**
 * Title formula.
 *
 * Every competitor that ranks converges on [grade] + [form] + role + India,
 * because that is how buyers type. We lead with the grade, add the primary
 * stocked form when we know it, and keep "India" for the transactional query.
 */
function titleFor(name: string, slug: string, forms: string[]): string {
  const spec = gradeSpec(slug);

  // `seoForm: null` means the grade opts out — its size rows do not hold a
  // product form. Otherwise take the explicit value, else the first size row.
  const candidate =
    spec && "seoForm" in spec ? spec.seoForm : forms[0] ?? null;

  // Never repeat a word the name already carries: "Plain Nickel Strip" must not
  // become "Plain Nickel Strip Strip Supplier in India".
  const useForm =
    candidate && !name.toLowerCase().includes(candidate.toLowerCase())
      ? candidate
      : null;

  return useForm
    ? `${name} ${useForm} Supplier in India`
    : `${name} Supplier & Stockholder in India`;
}

/** The distinct product forms we have size data for, in listed order. */
function stockedForms(slug: string): string[] {
  const spec = gradeSpec(slug);
  if (!spec) return [];
  return [...new Set(spec.sizes.map((s) => s.form))];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { product: productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) return {};

  const category = await getCategory(product.categorySlug);
  const categoryName = category?.name ?? "alloys";
  const forms = stockedForms(product.slug);

  return buildMetadata({
    title: titleFor(product.name, product.slug, forms),
    description: describe(product.name, product.uns, categoryName, forms),
    path: productPath(product),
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
  const forms = stockedForms(product.slug);
  const description = describe(product.name, product.uns, categoryName, forms);

  const related = siblings
    .filter((p) => p.slug !== product.slug)
    .slice(0, 6);

  const specs = [
    { label: "Grade", value: product.grade ?? product.name },
    ...(spec?.alsoKnownAs
      ? [{ label: "Also known as", value: <Designation>{spec.alsoKnownAs}</Designation> }]
      : []),
    ...(product.uns
      ? [{ label: "UNS designation", value: <Designation>{product.uns}</Designation> }]
      : []),
    // Standards only appear where we know them for this grade; a generic list
    // across every grade would be a claim we cannot stand behind.
    ...(spec && spec.standards.length > 0
      ? [{
          label: "Standards",
          value: (
            <span className="flex flex-wrap gap-1.5">
              {spec.standards.map((s) => (
                <Designation key={s}>{s}</Designation>
              ))}
            </span>
          ),
        }]
      : []),
    { label: "Material family", value: categoryName },
    {
      label: "Forms",
      value: forms.length > 0 ? forms.join(" · ") : PRODUCT_FORMS.join(" · "),
    },
    { label: "Processing", value: PROCESSING.join(" · ") },
    { label: "Availability", value: "Confirmed on enquiry" },
  ];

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
          }),
          // Only emitted where real FAQs are rendered on the page. Never
          // fabricated to win the rich result.
          ...(spec?.faqs?.length ? [faqSchema(spec.faqs)] : []),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="min-w-0">
            <SectionHeading
              as="h1"
              eyebrow={categoryName}
              title={product.name}
              description={description}
            />

            {product.trademarkOwner && (
              <div className="mt-6">
                <Notice tone="warning">
                  {product.name.split(" ")[0]}® is a registered trademark of{" "}
                  {product.trademarkOwner}. {SITE.name} is an independent stockholder
                  and is not affiliated with, endorsed by or sponsored by the
                  trademark owner. The grade name identifies the material
                  specification supplied.
                </Notice>
              </div>
            )}

            {spec && (
              <p className="mt-6 text-lg leading-relaxed text-steel-800">
                {spec.character}
              </p>
            )}

            <div className="mt-8">
              <h2 className="text-xl font-bold text-steel-900">
                Supply information
              </h2>
              <div className="mt-4">
                <SpecTable rows={specs} />
              </div>

              {/*
                Chemistry, mechanical properties and tolerances stay unpublished:
                they belong to the mill certificate for the specific heat, not to a
                grade page. Sizes below ARE published, because they come from the
                company's own product file — see src/lib/specs.ts.
              */}
              <p className="mt-4 text-sm text-muted">
                Chemical composition, mechanical properties and dimensional
                tolerances are supplied against the applicable standard with each
                order. Ask us for the datasheet and test certificate for the exact
                form and size you need.
              </p>
            </div>

            {/* Size ranges — the question buyers actually search for */}
            {spec && spec.sizes.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-steel-900">
                  {product.name} sizes
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Size ranges recorded in our own product listings. Availability
                  changes constantly — send your requirement and we will confirm
                  what is in stock against it.
                </p>

                <div className="table-scroll mt-4 rounded-lg border border-line">
                  <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                    <caption className="sr-only">
                      {product.name} size ranges by product form, in millimetres
                    </caption>
                    <thead>
                      <tr className="border-b border-line bg-surface-subtle">
                        <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Form</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Thickness (mm)</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Width (mm)</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-steel-800">Length (mm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {spec.sizes.map((size, i) => (
                        <tr key={size.form} className={i % 2 === 1 ? "bg-surface-subtle" : undefined}>
                          <th scope="row" className="border-b border-line px-4 py-3 font-medium text-steel-900">
                            {size.form}
                          </th>
                          <td className="designation border-b border-line px-4 py-3 text-ink">
                            {size.thicknessMm ?? "—"}
                          </td>
                          <td className="designation border-b border-line px-4 py-3 text-ink">
                            {size.widthMm ?? "—"}
                          </td>
                          <td className="designation border-b border-line px-4 py-3 text-ink">
                            {size.lengthMm ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Applications — "where is this grade used" is a real query */}
            {spec && spec.applications.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-steel-900">
                  {product.name} applications
                </h2>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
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
              </div>
            )}

            {/* FAQs — real buyer questions, and the source of the FAQPage schema */}
            {spec?.faqs && spec.faqs.length > 0 && (
              <div className="mt-10">
                <h2 className="text-xl font-bold text-steel-900">
                  {product.name} — frequently asked
                </h2>
                <dl className="mt-4">
                  {spec.faqs.map((faq) => (
                    <div key={faq.question} className="border-b border-line py-5 first:border-t">
                      <dt className="font-semibold text-steel-900">{faq.question}</dt>
                      <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#enquire">Request a quote</ButtonLink>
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
                Send the grade, form, dimensions and quantity and we will quote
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
                  {item.uns && <Designation>{item.uns}</Designation>}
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
    </>
  );
}
