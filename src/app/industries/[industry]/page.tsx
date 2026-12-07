import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { ButtonLink, Card, Designation, Section, SectionHeading } from "@/components/ui";
import {
  getCategories, getIndustries, getIndustry, getProducts, productPath,
  type Category,
} from "@/lib/data";
import { categoryImage, categoryImages, industryGallery, industryPhoto, type ProductImage } from "@/lib/images";
import { industryProfile } from "@/lib/industries";
import { breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";
import { INDUSTRY_SEO } from "@/lib/seo-pages";
import { fitTitle, supplierTitles } from "@/lib/seo-title";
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

  const profile = industryProfile(slug);

  const seo = INDUSTRY_SEO[industry.slug];
  return buildMetadata({
    title: fitTitle(seo?.titles ?? supplierTitles(profile?.titleSubject ?? `${industry.name} Materials`)),
    description: seo?.description ?? industry.summary,
    path: `/industries/${industry.slug}`,
  });
}

export default async function IndustryPage({ params }: Params) {
  const { industry: slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) notFound();

  const [products, categories, industries] = await Promise.all([
    getProducts(),
    getCategories(),
    getIndustries(),
  ]);

  const profile = industryProfile(slug);

  // Grades named in the profile, resolved against the published catalogue. A
  // grade that has been withdrawn simply drops out rather than breaking the page.
  const keyGrades = (profile?.keyGrades ?? []).flatMap((k) => {
    const product = products.find((p) => p.slug === k.slug);
    return product ? [{ ...k, product }] : [];
  });

  // The material families those grades belong to, rolled up to top level so that
  // Inconel 625 points to "Nickel Alloys & Super Alloys", not to "Inconel".
  const topLevel = (categorySlug: string): Category | undefined => {
    const c = categories.find((x) => x.slug === categorySlug);
    return c?.parentSlug ? categories.find((x) => x.slug === c.parentSlug) : c;
  };
  const families = [
    ...new Map(
      keyGrades
        .map((k) => topLevel(k.product.categorySlug))
        .filter((c): c is Category => Boolean(c))
        .map((c) => [c.slug, c]),
    ).values(),
  ];

  // One photograph per image set, our own stock only. See industries.ts.
  const images = [
    ...new Map(
      (profile?.imageSets ?? [])
        .map((set) => categoryImages(set)[0])
        .filter((img): img is ProductImage => Boolean(img))
        .map((img) => [img.src, img]),
    ).values(),
  ];
  // The brochure's photograph of the industry leads where there is one; our own
  // stock photographs then follow as the gallery. Without it, our own lead.
  const brochureHero = industryPhoto(slug);
  const [ownHero, ...ownRest] = images;
  const hero = brochureHero ?? ownHero;
  const gallery: (ProductImage & { illustrative?: boolean })[] = [...industryGallery(slug), ...(brochureHero ? images : ownRest)];

  const others = industries.filter((i) => i.slug !== slug);

  const trail = [
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.name, path: `/industries/${industry.slug}` },
  ];

  return (
    <>
      <JsonLd
        json={jsonLdGraph(
          breadcrumbSchema(trail),
          ...(profile?.faqs?.length ? [faqSchema(profile.faqs)] : []),
        )}
      />
      <Breadcrumbs trail={trail} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="min-w-0">
            <SectionHeading
              as="h1"
              eyebrow="Industries"
              title={INDUSTRY_SEO[industry.slug]?.h1 ?? profile?.h1 ?? `${industry.name} materials`}
              description={industry.summary}
            />
            {profile?.intro && (
              <p className="mt-5 max-w-2xl leading-relaxed text-muted">{profile.intro}</p>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#enquire">Request a quote</ButtonLink>
              <ButtonLink href="/products" variant="secondary">
                Browse all grades
              </ButtonLink>
            </div>
          </div>

          {hero && (
            <figure className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="relative aspect-4/3">
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
                {brochureHero
                  ? "Illustrative image."
                  : `Material from our own stock that we supply to ${industry.name.toLowerCase()} buyers.`}
              </figcaption>
            </figure>
          )}
        </div>
      </Section>

      {keyGrades.length > 0 && (
        <Section tone="subtle">
          <h2 className="text-2xl font-bold text-steel-900">
            Grades commonly specified for {industry.name}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            The final choice always depends on the service conditions. Each grade
            links to its full specification.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {keyGrades.map(({ product, why }) => (
              <li key={product.slug}>
                <Link
                  href={productPath(product)}
                  className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-brand-400"
                >
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-steel-900 group-hover:text-brand-700">
                      {product.name}
                    </span>
                    {product.uns && <Designation>{product.uns}</Designation>}
                  </span>
                  <span className="mt-2 text-sm leading-relaxed text-muted">{why}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {gallery.length > 0 && (
        <Section className="pb-0">
          <h2 className="sr-only">{industry.name} material photographs</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((image) => (
              <figure
                key={image.src}
                className="relative aspect-video overflow-hidden rounded-lg border border-line"
              >
                <Image
                  src={image.thumb}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
                {image.illustrative && (
                  <figcaption className="absolute bottom-2 left-2 rounded bg-steel-900/75 px-2 py-1 text-xs text-white">
                    Illustrative image
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {families.length > 0 && (
        <Section>
          <h2 className="text-2xl font-bold text-steel-900">
            Material families for {industry.name}
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {families.map((category) => (
              <Card
                key={category.slug}
                href={`/products/${category.slug}`}
                title={category.name}
                description={category.summary}
                image={categoryImage(category.slug)}
              />
            ))}
          </div>
        </Section>
      )}

      <Section tone="subtle">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Forms supplied</h2>
            <p className="mt-3 text-muted">{PRODUCT_FORMS.join(", ")}.</p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-steel-900">Processing</h2>
            <p className="mt-3 text-muted">{PROCESSING.join(", ")}.</p>
            <p className="mt-4">
              <Link href="/infrastructure" className="font-semibold text-brand-700 hover:underline">
                See our production equipment
              </Link>
            </p>
          </div>
        </div>
      </Section>

      {profile?.faqs && profile.faqs.length > 0 && (
        <Section>
          <h2 className="text-2xl font-bold text-steel-900">
            Common questions about {industry.name}
          </h2>
          <dl className="mt-6 max-w-3xl">
            {profile.faqs.map((faq) => (
              <div key={faq.question} className="border-b border-line py-5 first:border-t">
                <dt className="font-semibold text-steel-900">{faq.question}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      <Section tone="dark" id="enquire" className="scroll-mt-20 md:scroll-mt-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <SectionHeading
            tone="dark"
            eyebrow="Get pricing"
            title={`${industry.name} enquiry`}
            description="Tell us the grade, form and quantity, or describe the service conditions and we will suggest options."
          />
          <div>
            <QuickEnquiry tone="dark" productName={`${industry.name} materials`} />
          </div>
        </div>
      </Section>

      <Section tone="subtle">
        <h2 className="text-lg font-semibold text-steel-900">Other industries we supply</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((i) => (
            <li key={i.slug}>
              <Link
                href={`/industries/${i.slug}`}
                className="inline-block rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-medium text-steel-700 hover:border-brand-400 hover:text-brand-700"
              >
                {i.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
