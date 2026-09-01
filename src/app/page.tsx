import Link from "next/link";
import type { Metadata } from "next";

import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import {
  ButtonLink, Card, Designation, Section, SectionHeading,
} from "@/components/ui";
import {
  getTopCategories, getIndustries, getProducts, productPath,
} from "@/lib/data";
import {
  NIPPON_PARTNERSHIP, PROCESSING, PRODUCT_FORMS, SITE,
  SOURCING_COUNTRIES, yearsInBusiness,
} from "@/lib/site";
import { buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Nickel Alloy, Stainless Steel & Titanium Stockholder",
  description:
    "Importer and stockholder of nickel alloys, stainless steel, titanium, duplex and super duplex since 1974. Supplying aerospace, oil & gas, chemical and EV battery industries from Mumbai.",
  path: "/",
});

/**
 * Homepage FAQs.
 *
 * Every answer here is supported by BUSINESS_REQUIREMENTS.md §1. Questions buyers
 * genuinely ask but the business has not yet answered — MOQ, lead times, test
 * certificates — are deliberately absent rather than answered speculatively.
 */
const FAQS = [
  {
    question: "What materials does Ramani Steel House stock?",
    answer:
      "Pure nickel, nickel alloys and super alloys (Inconel, Incoloy, Monel, Hastelloy and Nimonic), titanium and titanium alloys from Grade 1 to Grade 23, 300-series stainless steel, duplex and super duplex, 6Mo super-austenitic and special stainless grades. We also manufacture nickel, copper, aluminium and clad busbars.",
  },
  {
    question: "Which forms are these materials available in?",
    answer: `We supply ${PRODUCT_FORMS.join(", ").toLowerCase()}. Availability varies by grade, so please send your requirement and we will confirm what is in stock.`,
  },
  {
    question: "Which industries does Ramani Steel House supply?",
    answer:
      "Aerospace, oil and gas, chemical, pharmaceutical, automobile, EV battery, construction and electrical industries.",
  },
  {
    question: "Where is Ramani Steel House located?",
    answer: `Our office is at ${SITE.address.line}, ${SITE.address.city} ${SITE.address.postalCode}, ${SITE.address.state}, ${SITE.address.country}. We have supplied customers in India and internationally since ${SITE.foundedYear}.`,
  },
  {
    question: "Can Ramani Steel House cut or process material to size?",
    answer: `Yes. Our in-house processing covers ${PROCESSING.join(", ").toLowerCase()}. We also produce precision sheet metal components, from prototypes on laser and waterjet through to volume production by stamping.`,
  },
];

export default async function HomePage() {
  const [categories, industries, products] = await Promise.all([
    getTopCategories(),
    getIndustries(),
    getProducts(),
  ]);

  const years = yearsInBusiness();

  return (
    <>
      <JsonLd json={jsonLdGraph(faqSchema(FAQS))} />

      {/* Hero: what we supply, who we supply, why buy here */}
      <section className="border-b border-line bg-steel-800">
        <div className="container-page py-16 md:py-24">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-sm bg-accent-400/15 px-3 py-1 text-sm font-semibold text-accent-400">
              Established {SITE.foundedYear} · {years} years in metals
            </p>
            <h1 className="text-3xl font-bold text-white md:text-5xl">
              Nickel alloys, stainless steel and titanium, held in stock in Mumbai
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-steel-200 md:text-xl">
              {SITE.name} imports and stockholds nickel and nickel-based alloys,
              stainless steel, titanium, duplex, super duplex and high-performance
              stainless for the aerospace, oil &amp; gas, chemical, pharmaceutical,
              automobile, construction, electrical and EV battery industries.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/request-quote" variant="onDark">
                Request a quote
              </ButtonLink>
              <ButtonLink
                href="/products"
                variant="secondary"
                className="border-steel-500 bg-transparent text-white hover:bg-steel-700 hover:border-steel-400"
              >
                View products
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* Trust indicators. Every figure below is derived from verified data. */}
      <section className="border-b border-line bg-surface-subtle">
        <div className="container-page">
          <dl className="grid grid-cols-2 gap-px overflow-hidden bg-line md:grid-cols-4">
            <Stat value={`${years}`} label="Years in metals" />
            <Stat value={`${products.length}+`} label="Grades in the catalogue" />
            <Stat value={`${industries.length}`} label="Industries served" />
            <Stat value={`${SOURCING_COUNTRIES.length}`} label="Countries sourced from" />
          </dl>
        </div>
      </section>

      {/* Nippon partnership — the strongest differentiator the company has */}
      <Section tone="default">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Partnership"
              title="Appointed by Nippon Steel Stainless Corporation, Japan"
              description={`NSSC and Nippon Steel Trading Corporation have collaborated with ${SITE.name} for ${NIPPON_PARTNERSHIP.activities.join(", ")} of ${NIPPON_PARTNERSHIP.scope}.`}
            />
            <p className="mt-5 max-w-2xl text-muted">
              For buyers, that means Japanese mill material available from Indian
              stock, with the traceability of a mill-appointed distribution channel.
            </p>
            <div className="mt-7">
              <ButtonLink href="/about" variant="secondary">
                More about the company
              </ButtonLink>
            </div>
          </div>

          <ul className="grid gap-3 rounded-lg border border-line bg-surface-subtle p-6">
            {NIPPON_PARTNERSHIP.partners.map((partner) => (
              <li key={partner} className="flex gap-3 text-sm text-steel-800">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-600" />
                {partner}
              </li>
            ))}
            <li className="mt-2 border-t border-line pt-4 text-sm text-muted">
              Scope: {NIPPON_PARTNERSHIP.scope}.
            </li>
          </ul>
        </div>
      </Section>

      {/* Product categories */}
      <Section tone="subtle">
        <SectionHeading
          eyebrow="Product range"
          title="What we stock"
          description="Every family below is held or sourced through our global mill network. Send a requirement and we will confirm current stock, form and size."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Card
              key={category.slug}
              href={`/products/${category.slug}`}
              title={category.name}
              description={category.summary}
            />
          ))}
        </div>
      </Section>

      {/* Forms and processing */}
      <Section>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-steel-900 md:text-3xl">
              Available forms
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PRODUCT_FORMS.map((form) => (
                <li
                  key={form}
                  className="rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-sm font-medium text-steel-700"
                >
                  {form}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-steel-900 md:text-3xl">
              In-house processing
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {PROCESSING.map((process) => (
                <li
                  key={process}
                  className="rounded-md border border-line bg-surface-subtle px-3 py-1.5 text-sm font-medium text-steel-700"
                >
                  {process}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-muted">
              We support prototype work on laser and waterjet, and volume production
              by stamping.{" "}
              <Link href="/infrastructure" className="font-semibold text-brand-700 hover:underline">
                See our production equipment
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      {/* Industries */}
      <Section tone="subtle">
        <SectionHeading
          eyebrow="Industries"
          title="Who we supply"
          description="Material selection changes completely by service environment. These are the sectors we supply most often."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industries.map((industry) => (
            <Card
              key={industry.slug}
              href={`/industries/${industry.slug}`}
              title={industry.name}
              description={industry.summary}
            />
          ))}
        </div>
      </Section>

      {/* Frequently requested grades */}
      <Section>
        <SectionHeading
          eyebrow="Frequently requested"
          title="Popular grades"
        />
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_SLUGS.map((slug) => {
            const product = products.find((p) => p.slug === slug);
            if (!product) return null;
            return (
              <li key={slug}>
                <Link
                  href={productPath(product)}
                  className="flex items-center justify-between gap-3 rounded-md border border-line px-4 py-3 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
                >
                  <span className="font-medium text-steel-900">{product.name}</span>
                  {product.uns && <Designation>UNS {product.uns}</Designation>}
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* FAQ */}
      <Section tone="subtle">
        <SectionHeading eyebrow="Questions" title="Frequently asked" />
        <dl className="mt-8 max-w-3xl divide-y divide-line border-y border-line">
          {FAQS.map((faq) => (
            <div key={faq.question} className="py-5">
              <dt className="text-lg font-semibold text-steel-900">{faq.question}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Closing CTA with the form inline — one less click than a separate page */}
      <Section tone="dark">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <SectionHeading
              tone="dark"
              eyebrow="Get pricing"
              title="Send us your requirement"
              description="Tell us the grade, form and quantity you need. Our sales team will come back to you with availability and pricing."
            />
            <div className="mt-8 flex flex-col gap-2 text-steel-200">
              {SITE.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  data-analytics="phone_click"
                  className="text-lg font-semibold text-white hover:underline"
                >
                  {phone}
                </a>
              ))}
              <a
                href={`mailto:${SITE.email}`}
                data-analytics="email_click"
                className="text-steel-200 hover:text-white"
              >
                {SITE.email}
              </a>
            </div>
          </div>

          <div className="rounded-lg bg-surface p-6 md:p-8">
            <QuoteForm compact />
          </div>
        </div>
      </Section>
    </>
  );
}

/**
 * Grades most often asked for. Hand-picked rather than computed, because "popular"
 * is a sales judgement and there is no enquiry history on this site yet to derive
 * it from. Revisit once `inquiries` has data.
 */
const POPULAR_SLUGS = [
  "inconel-625",
  "hastelloy-c276",
  "titanium-grade-5",
  "stainless-steel-316l",
  "duplex-2205",
  "904l",
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="bg-surface-subtle px-4 py-8 text-center">
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block text-3xl font-bold text-brand-700 md:text-4xl">
          {value}
        </span>
        <span className="mt-1 block text-sm text-muted">{label}</span>
      </dd>
    </div>
  );
}
