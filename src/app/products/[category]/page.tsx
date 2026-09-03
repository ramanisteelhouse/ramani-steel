import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import {
  ButtonLink, Card, Designation, Section, SectionHeading,
} from "@/components/ui";
import {
  getCategories, getCategory, getProductsByCategory, getSubcategories,
  productPath,
} from "@/lib/data";
import { categoryImages } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { PRODUCT_FORMS } from "@/lib/site";

type Params = { params: Promise<{ category: string }> };

/** Every published category becomes a static route. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(slug);
  if (!category) return {};

  return buildMetadata({
    title: `${category.name} Supplier & Stockholder India`,
    description: category.summary,
    path: `/products/${category.slug}`,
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

  const gallery = categoryImages(category.slug);
  const hero = gallery[0] ?? null;

  const trail = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    ...(parent ? [{ name: parent.name, path: `/products/${parent.slug}` }] : []),
    { name: category.name, path: `/products/${category.slug}` },
  ];

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(trail))} />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <SectionHeading
              as="h1"
              eyebrow={parent ? parent.name : "Product range"}
              title={category.name}
              description={category.summary}
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/request-quote">Request a quote</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">Talk to sales</ButtonLink>
            </div>
          </div>

          {/* Our own stock, not stock photography. Omitted where we have none. */}
          {hero && (
            <div className="relative aspect-4/3 overflow-hidden rounded-lg border border-line">
              <Image
                src={hero.src}
                alt={hero.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </Section>

      {gallery.length > 1 && (
        <Section tone="subtle" className="pt-0">
          <h2 className="sr-only">{category.name} stock photographs</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.slice(1).map((image) => (
              <figure
                key={image.src}
                className="relative aspect-4/3 overflow-hidden rounded-lg border border-line"
              >
                <Image
                  src={image.thumb}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover"
                />
              </figure>
            ))}
          </div>
        </Section>
      )}

      {subcategories.length > 0 && (
        <Section tone="subtle" className="pt-0">
          <h2 className="text-2xl font-bold text-steel-900">Alloy families</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subcategories.map((sub) => (
              <Card
                key={sub.slug}
                href={`/products/${sub.slug}`}
                title={sub.name}
                description={sub.summary}
              />
            ))}
          </div>
        </Section>
      )}

      <Section tone={subcategories.length > 0 ? "default" : "subtle"}>
        <h2 className="text-2xl font-bold text-steel-900">
          Grades we supply
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Supplied in {PRODUCT_FORMS.join(", ").toLowerCase()}, subject to grade and
          current stock.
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
                  {product.uns && <Designation>{product.uns}</Designation>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section tone="dark">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <SectionHeading
            tone="dark"
            eyebrow="Get pricing"
            title={`Enquire about ${category.name}`}
            description="Tell us the grade, form, size and quantity. We will confirm availability and price."
          />
          <div className="rounded-lg bg-surface p-6 md:p-8">
            <QuoteForm compact productName={category.name} />
          </div>
        </div>
      </Section>
    </>
  );
}
