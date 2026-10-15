import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Card, Designation, Section, SectionHeading } from "@/components/ui";
import { getTopCategories, getProductsByCategory, productPath } from "@/lib/data";
import { categoryImage } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { PRODUCT_FORMS } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Products", path: "/products" },
];

export const metadata: Metadata = buildMetadata({
  title: "Products — Nickel Alloys, Stainless Steel, Titanium",
  description:
    "Full product range: pure nickel, Inconel, Incoloy, Monel, Hastelloy, Nimonic, titanium, stainless steel, duplex, super duplex, 6Mo and busbars, supplied from Mumbai.",
  path: "/products",
});

export default async function ProductsIndexPage() {
  const categories = await getTopCategories();
  const grouped = await Promise.all(
    categories.map(async (category) => ({
      category,
      products: await getProductsByCategory(category.slug),
    })),
  );

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Product range"
          title="Nickel alloys, stainless steel, titanium and busbars"
          description="Grades are listed exactly as we supply them, with UNS designations where they apply. Availability changes with the market, so send your requirement and we will confirm current stock, form and size."
        />

        <p className="mt-6 max-w-3xl text-muted">
          Supplied in {PRODUCT_FORMS.join(", ").toLowerCase()}.
        </p>
      </Section>

      <Section tone="subtle" className="pt-0">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Card
              key={category.slug}
              href={`/products/${category.slug}`}
              title={category.name}
              description={category.summary}
              headingLevel="h2"
              image={categoryImage(category.slug)}
            />
          ))}
        </div>
      </Section>

      {/* Full grade list. Flat and crawlable, so every product page is one hop away. */}
      {grouped.map(({ category, products }) =>
        products.length === 0 ? null : (
          <Section key={category.slug} className="border-t border-line">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-2xl font-bold text-steel-900">
                {category.name}
              </h2>
              <Link
                href={`/products/${category.slug}`}
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                About {category.name} →
              </Link>
            </div>

            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.slug}>
                  <Link
                    href={productPath(product)}
                    className="flex items-center justify-between gap-3 rounded-md border border-line px-4 py-3 text-sm transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                  >
                    <span className="font-medium text-steel-900">
                      {product.name}
                    </span>
                    {product.uns && <Designation>{product.uns}</Designation>}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ),
      )}
    </>
  );
}
