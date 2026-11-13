import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { Section, SectionHeading } from "@/components/ui";
import { getCategories } from "@/lib/data";
import { breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";
import { PROCESSING, SITE } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Request a quote", path: "/request-quote" },
];

export const metadata: Metadata = buildMetadata({
  title: "Request a Quote for Nickel, Titanium and Stainless",
  description:
    "Send your grade, form, size and quantity to Ramani Steel House and our sales team will confirm availability and pricing.",
  path: "/request-quote",
});

const FAQS = [
  {
    question: "What should I send to get a quote?",
    answer:
      "The grade or UNS number, the form (sheet, plate, coil, round bar, pipe, tube, wire or strip), the dimensions, the quantity in kg or pieces, and the standard or certification you are buying to. If you are not sure of the grade, describe where the material will be used and the conditions it will see, and we will suggest options.",
  },
  {
    question: "Can you cut material to size?",
    answer: `Yes. We offer ${PROCESSING.slice(0, -1).join(", ").toLowerCase()} and ${PROCESSING.at(-1)?.toLowerCase()}. Give the finished dimensions in your request and we will quote the cutting with the material.`,
  },
  {
    question: "Does the material come with test certificates?",
    answer:
      "Yes. Stocked mill products are supplied with the mill test certificate for the heat they were cut from. If you need a particular standard or a third-party inspection, say so in your request.",
  },
  {
    question: "Do you quote for export?",
    answer:
      "We are a registered importer and exporter, and exporting is within the scope of our ISO 9001 and AS9120 certificates. Give the destination country in your request so freight can be included.",
  },
];

export default async function RequestQuotePage() {
  const categories = (await getCategories()).filter((c) => !c.parentSlug);

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL), faqSchema(FAQS))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Get pricing"
              title="Request a quote"
              description="Tell us what you need and our sales team will come back with availability and pricing. The more detail you can give on grade, form and size, the faster we can quote."
            />

            <div className="mt-8 rounded-lg border border-line bg-surface-subtle p-6">
              <h2 className="text-base font-semibold text-steel-900">
                Helpful to include
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {[
                  "Grade or UNS number, if you know it",
                  "Form: sheet, plate, coil, bar, pipe, tube, wire or strip",
                  "Dimensions: thickness, width, length or diameter",
                  "Quantity, in kg or pieces",
                  "Standard you are buying to, and any certification required",
                  "Where the material is going, for freight",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted">
                Not sure of the grade? Describe the service conditions instead and
                we will suggest options.
              </p>
            </div>

            <div className="mt-8 text-sm">
              <p className="font-semibold text-steel-900">Prefer to call?</p>
              <div className="mt-2 flex flex-col gap-1">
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

          <div className="rounded-lg border border-line bg-surface p-6 md:p-8">
            <QuoteForm />
          </div>
        </div>
      </Section>

      <Section tone="subtle" aria-labelledby="quote-faq">
        <h2 id="quote-faq" className="text-2xl font-bold text-steel-900">
          Before you send your request
        </h2>
        <dl className="mt-6 max-w-3xl">
          {FAQS.map((faq) => (
            <div key={faq.question} className="border-b border-line py-5 first:border-t">
              <dt className="font-semibold text-steel-900">{faq.question}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-xl font-bold text-steel-900">What you can ask us to quote</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/products/${c.slug}`}
                className="block rounded-md border border-line bg-surface px-4 py-3 text-sm font-medium text-steel-900 transition-colors hover:border-brand-300"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
