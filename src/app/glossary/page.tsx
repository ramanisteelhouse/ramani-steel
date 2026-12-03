import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { Designation, Section, SectionHeading } from "@/components/ui";
import { getProducts, productPath } from "@/lib/data";
import { GLOSSARY, glossaryId } from "@/lib/glossary";
import {
  breadcrumbSchema, buildMetadata, definedTermSetSchema, jsonLdGraph,
} from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Metallurgy Glossary: PREN, Sensitisation, H Grades",
  description:
    "Plain definitions of terms used when specifying nickel alloys, stainless, titanium and duplex: PREN, sensitisation, H grades, ELI and mill test certificates.",
  path: "/glossary",
});

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Glossary", path: "/glossary" },
];

/**
 * The terms behind the grade pages.
 *
 * Written to be quoted. "What is PREN" and "what is knife-line attack" are
 * questions buyers ask a search engine and, increasingly, an assistant — and the
 * page that answers them in one accurate paragraph is the page that gets cited.
 * Each entry is marked up as a DefinedTerm so the definition can be read as data
 * rather than inferred from prose.
 *
 * Every term here is one the site actually uses on a grade page, and each entry
 * links back to the grades where it decides something.
 */
export default async function GlossaryPage() {
  const products = await getProducts();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <>
      <JsonLd
        json={jsonLdGraph(
          breadcrumbSchema(TRAIL),
          definedTermSetSchema({
            name: "Metallurgy glossary",
            description:
              "Definitions of the specification terms used across the Ramani Steel House grade pages.",
            path: "/glossary",
            terms: GLOSSARY.map((entry) => ({
              term: entry.term,
              definition: entry.definition,
              id: glossaryId(entry.term),
              alsoKnownAs: entry.alsoKnownAs,
            })),
          }),
        )}
      />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <div className="max-w-3xl">
          <SectionHeading
            as="h1"
            eyebrow="Reference"
            title="Metallurgy glossary"
            description="Plain definitions of the terms that affect which grade you order, with links to the grades where each one matters."
          />
          <p className="mt-6 text-sm leading-relaxed text-muted">
            These are general definitions of standard metallurgical practice. They
            describe what the terms mean, not what we hold in stock. Where a term
            decides a grade choice, the relevant grade pages are linked beneath it.
          </p>
        </div>

        {/* Jump list: short, and it is what an engine reads as the page's contents. */}
        <nav aria-label="Terms" className="mt-10 rounded-lg border border-line bg-surface-subtle p-5">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {GLOSSARY.map((entry) => (
              <li key={entry.term}>
                <a
                  href={`#${glossaryId(entry.term)}`}
                  className="font-medium text-brand-700 hover:underline"
                >
                  {entry.term}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <dl className="mt-10 max-w-3xl">
          {GLOSSARY.map((entry) => {
            const related = (entry.relatedGrades ?? [])
              .map((slug) => bySlug.get(slug))
              .filter((p): p is NonNullable<typeof p> => Boolean(p));

            return (
              <div
                key={entry.term}
                id={glossaryId(entry.term)}
                className="border-b border-line py-7 first:border-t scroll-mt-28"
              >
                <dt>
                  <h2 className="text-xl font-bold text-steel-900">{entry.term}</h2>
                  {entry.alsoKnownAs && entry.alsoKnownAs.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap gap-1.5">
                      {entry.alsoKnownAs.map((alias) => (
                        <Designation key={alias}>{alias}</Designation>
                      ))}
                    </p>
                  )}
                </dt>
                <dd className="mt-3 leading-relaxed text-steel-800">
                  {entry.definition}
                  {related.length > 0 && (
                    <p className="mt-3 text-sm text-muted">
                      Where it matters:{" "}
                      {related.map((product, i) => (
                        <span key={product.slug}>
                          {i > 0 && ", "}
                          <Link
                            href={productPath(product)}
                            className="font-medium text-brand-700 hover:underline"
                          >
                            {product.name}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                </dd>
              </div>
            );
          })}
        </dl>

        <div className="max-w-3xl">
          {/* No enquiry form on this page, so the button goes to the quote page. */}
          <CtaBand heading="Not sure which grade your service conditions need?" href="/request-quote">
            Send the medium, temperature, pressure and the standard you work to.
            We will tell you which grades qualify and what we hold.
          </CtaBand>
        </div>
      </Section>
    </>
  );
}
