import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Card, Section, SectionHeading } from "@/components/ui";
import { getIndustries } from "@/lib/data";
import { industryCardImage } from "@/lib/images";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Industries", path: "/industries" },
];

export const metadata: Metadata = buildMetadata({
  title: "Industries We Supply",
  description:
    "Materials for aerospace, oil & gas, chemical, pharmaceutical, automobile, EV battery, construction and electrical industries, supplied from Mumbai since 1974.",
  path: "/industries",
});

export default async function IndustriesPage() {
  const industries = await getIndustries();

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
    </>
  );
}
