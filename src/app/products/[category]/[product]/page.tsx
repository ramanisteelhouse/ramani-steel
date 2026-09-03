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
  breadcrumbSchema, buildMetadata, jsonLdGraph, productSchema,
} from "@/lib/seo";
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
 */
function describe(name: string, uns: string | null, categoryName: string): string {
  const unsPart = uns ? ` (UNS ${uns})` : "";
  return `${name}${unsPart} supplied by ${SITE.name}, importer and stockholder of ${categoryName} in Mumbai since ${SITE.foundedYear}. Request current stock, sizes and pricing.`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { product: productSlug } = await params;
  const product = await getProduct(productSlug);
  if (!product) return {};

  const category = await getCategory(product.categorySlug);
  const categoryName = category?.name ?? "alloys";

  return buildMetadata({
    title: `${product.name} Supplier & Stockholder`,
    description: describe(product.name, product.uns, categoryName),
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

  const description = describe(product.name, product.uns, categoryName);

  const related = siblings
    .filter((p) => p.slug !== product.slug)
    .slice(0, 6);

  const specs = [
    { label: "Grade", value: product.grade ?? product.name },
    ...(product.uns
      ? [{ label: "UNS designation", value: <Designation>{product.uns}</Designation> }]
      : []),
    { label: "Material family", value: categoryName },
    { label: "Forms available", value: PRODUCT_FORMS.join(" · ") },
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
          }),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div>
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

            <div className="mt-8">
              <h2 className="text-xl font-bold text-steel-900">
                Supply information
              </h2>
              <div className="mt-4">
                <SpecTable rows={specs} />
              </div>

              {/*
                Chemistry, mechanical properties, tolerances, MOQ and lead times are
                deliberately not published: none are verified for this company yet.
                See BUSINESS_REQUIREMENTS.md §2. Saying so is more useful to a buyer
                than a plausible-looking table would be.
              */}
              <p className="mt-4 text-sm text-muted">
                Chemical composition, mechanical properties and dimensional
                tolerances are supplied against the applicable ASTM or equivalent
                standard with each order. Ask us for the datasheet and test
                certificate for the exact form and size you need.
              </p>
            </div>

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
