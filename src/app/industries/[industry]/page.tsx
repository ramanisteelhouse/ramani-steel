import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { ButtonLink, Card, Section, SectionHeading } from "@/components/ui";
import { getIndustries, getIndustry, getTopCategories } from "@/lib/data";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import { PROCESSING, PRODUCT_FORMS } from "@/lib/site";

type Params = { params: Promise<{ industry: string }> };

export async function generateStaticParams() {
  const industries = await getIndustries();
  return industries.map((i) => ({ industry: i.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { industry: slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) return {};

  return buildMetadata({
    title: `${industry.name} Material Supplier India`,
    description: industry.summary,
    path: `/industries/${industry.slug}`,
  });
}

export default async function IndustryPage({ params }: Params) {
  const { industry: slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) notFound();

  const categories = await getTopCategories();

  const trail = [
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.name, path: `/industries/${industry.slug}` },
  ];

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(trail))} />
      <Breadcrumbs trail={trail} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Industries"
          title={`${industry.name} materials`}
          description={industry.summary}
        />
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/request-quote">Request a quote</ButtonLink>
          <ButtonLink href="/products" variant="secondary">
            Browse all grades
          </ButtonLink>
        </div>
      </Section>

      <Section tone="subtle">
        <h2 className="text-2xl font-bold text-steel-900">
          Material families we supply to {industry.name}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Grade selection depends on the specific service conditions. Send us the
          duty and we will help you narrow it down.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <Section>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Forms supplied</h2>
            <p className="mt-3 text-muted">
              {PRODUCT_FORMS.join(", ")}.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Processing</h2>
            <p className="mt-3 text-muted">{PROCESSING.join(", ")}.</p>
            <p className="mt-4">
              <Link
                href="/infrastructure"
                className="font-semibold text-brand-700 hover:underline"
              >
                See our production equipment
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <Section tone="dark">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <SectionHeading
            tone="dark"
            eyebrow="Get pricing"
            title={`${industry.name} enquiry`}
            description="Tell us the grade, form and quantity, or describe the service conditions and we will suggest options."
          />
          <div className="rounded-lg bg-surface p-6 md:p-8">
            <QuoteForm compact productName={`${industry.name} requirement`} />
          </div>
        </div>
      </Section>
    </>
  );
}
