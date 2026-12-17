import type { Metadata } from "next";

import Link from "next/link";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Card, Section, SectionHeading } from "@/components/ui";
import { getIndustries, getProducts, productPath } from "@/lib/data";
import { industryCardImage } from "@/lib/images";
import { industryProfile } from "@/lib/industries";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { PROCESSING } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Industries", path: "/industries" },
];

export const metadata: Metadata = buildMetadata({
  title: "Industries We Supply",
  description:
    "Materials for aerospace, oil & gas, chemical, pharmaceutical, medical implant, automobile, lithium-ion battery, construction and electrical industries, supplied from Mumbai since 1974.",
  path: "/industries",
});

export default async function IndustriesPage() {
  const [industries, products] = await Promise.all([getIndustries(), getProducts()]);

  // The four grades each sector's page lists first, resolved against the published
  // catalogue so a withdrawn grade drops out instead of leaving a dead link.
  const bySector = industries.flatMap((industry) => {
    const grades = (industryProfile(industry.slug)?.keyGrades ?? [])
      .flatMap((k) => products.find((p) => p.slug === k.slug) ?? [])
      .slice(0, 4);
    return grades.length > 0 ? [{ industry, grades }] : [];
  });

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Industries"
          title="Who we supply"
          description="The right alloy depends far more on the service environment than on the application name. These are the sectors we supply most often, and what tends to matter in each."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry) => (
            <Card
              key={industry.slug}
              href={`/industries/${industry.slug}`}
              title={industry.name}
              description={industry.summary}
              headingLevel="h2"
              image={industryCardImage(industry.slug)}
            />
          ))}
        </div>
      </Section>

      {bySector.length > 0 && (
        <Section tone="subtle" aria-labelledby="by-sector">
          <h2 id="by-sector" className="text-2xl font-bold text-steel-900">
            Grades most often specified, by sector
          </h2>
          <p className="mt-3 max-w-3xl text-muted">
            Each sector page explains why a grade earns its place and what to check before
            ordering. This is the short version: the grades we are asked for most in each,
            with a link to the stock page for each one.
          </p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="sr-only">Grades most often specified in each industry</caption>
              <thead className="bg-surface-subtle text-steel-900">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Industry</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Grades we are asked for most</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {bySector.map(({ industry, grades }) => (
                  <tr key={industry.slug}>
                    <th scope="row" className="px-4 py-3 align-top font-semibold text-steel-900">
                      <Link href={`/industries/${industry.slug}`} className="hover:text-brand-700 hover:underline">
                        {industry.name}
                      </Link>
                    </th>
                    <td className="px-4 py-3">
                      <ul className="flex flex-wrap gap-x-4 gap-y-1">
                        {grades.map((p) => (
                          <li key={p.slug}>
                            <Link href={productPath(p)} className="text-brand-700 hover:underline">
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <Section aria-labelledby="every-order">
        <h2 id="every-order" className="text-2xl font-bold text-steel-900">
          What comes with an order, whatever the industry
        </h2>
        <ul className="mt-5 grid max-w-4xl gap-3 text-steel-800 sm:grid-cols-2">
          <li className="rounded-lg border border-line p-4">
            <span className="font-semibold text-steel-900">Mill test certificate. </span>
            Stocked mill products are supplied with the certificate for the heat they came from.
          </li>
          <li className="rounded-lg border border-line p-4">
            <span className="font-semibold text-steel-900">Cut to size. </span>
            We offer {PROCESSING.slice(0, -1).join(", ").toLowerCase()} and {PROCESSING.at(-1)?.toLowerCase()}, to your dimensions.
          </li>
          <li className="rounded-lg border border-line p-4">
            <span className="font-semibold text-steel-900">Aerospace-grade traceability. </span>
            Certified to AS9120:2018, the quality standard for aerospace stockist distributors.{" "}
            <Link href="/quality" className="font-semibold text-brand-700 hover:underline">
              See the certificates
            </Link>
            .
          </li>
          <li className="rounded-lg border border-line p-4">
            <span className="font-semibold text-steel-900">Help choosing a grade. </span>
            Describe the service conditions and we will suggest options.{" "}
            <Link href="/request-quote" className="font-semibold text-brand-700 hover:underline">
              Request an Offer
            </Link>
            .
          </li>
        </ul>
      </Section>
    </>
  );
}
