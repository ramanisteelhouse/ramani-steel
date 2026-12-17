import Link from "next/link";
import { ButtonLink, Section } from "@/components/ui";
import { getTopCategories } from "@/lib/data";

/**
 * 404.
 *
 * The legacy site used .html URLs, so a mistyped or stale link is likely. Rather than
 * a dead end, this offers the catalogue — which is usually what the visitor wanted.
 */
export default async function NotFound() {
  const categories = await getTopCategories();

  return (
    <Section>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          404
        </p>
        <h1 className="mt-3 text-3xl font-bold text-steel-900 md:text-4xl">
          We could not find that page
        </h1>
        <p className="mt-4 text-lg text-muted">
          The page may have moved. Try the product range below, or send us your
          requirement and we will point you to the right material.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/products" variant="brand">Browse products</ButtonLink>
          <ButtonLink href="/request-quote" variant="secondary">
            Request an Offer
          </ButtonLink>
        </div>
      </div>

      <ul className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/products/${category.slug}`}
              className="inline-block rounded-md border border-line px-3 py-1.5 text-sm font-medium text-steel-700 hover:border-brand-300 hover:text-brand-700"
            >
              {category.name}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
