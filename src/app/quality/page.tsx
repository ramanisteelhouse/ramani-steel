import type { Metadata } from "next";
import Image from "next/image";
import { assetPath } from "@/lib/build-mode";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuickEnquiry } from "@/components/quick-enquiry";
import { Section, SectionHeading } from "@/components/ui";
import { boxProps, INSPECTION_PHOTOS, NSSC_IMAGE } from "@/lib/images";
import { PAGE_SEO } from "@/lib/seo-pages";
import { fitTitle } from "@/lib/seo-title";
import { breadcrumbSchema, buildMetadata, jsonLdGraph } from "@/lib/seo";
import {
  CERTIFICATIONS, SOURCING_COUNTRIES,
  type Certification,
} from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Quality", path: "/quality" },
];

export const metadata: Metadata = buildMetadata({
  title: fitTitle(PAGE_SEO.quality.titles),
  description: PAGE_SEO.quality.description,
  path: "/quality",
});

/** Formats an ISO date for display, or returns null so the row is omitted. */
function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function QualityPage() {
  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Quality"
          title={PAGE_SEO.quality.h1}
          description={`Our management systems are independently assessed, including to AS9120:2018, the aerospace standard written specifically for stockist distributors. Every certificate below is downloadable in full.`}
        />
      </Section>

      <Section tone="subtle" className="pt-0">
        <div className="grid gap-6 lg:grid-cols-3">
          {CERTIFICATIONS.map((cert) => (
            <CertificateCard key={cert.name} cert={cert} />
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 md:grid-cols-3">
          <QualityPoint
            title="Mill-sourced supply"
            body={`Material is imported through established mill relationships across ${SOURCING_COUNTRIES.length} countries, including our collaboration with Nippon Steel Stainless Steel Corporation, Japan on stainless steel and nickel alloy hot rolled plates.`}
          />
          <QualityPoint
            title="Documentation with every order"
            body="Material is supplied against the applicable ASTM or equivalent standard, with the mill test certificate for the heat supplied. Tell us what documentation your inspection process needs and we will confirm before dispatch."
          />
          <QualityPoint
            title="Verification before dispatch"
            body="Grade, form, dimensions and surface condition are checked against your order before material leaves us. Where a specific test or third-party inspection is required, tell us at enquiry stage so it can be arranged."
          />
        </div>

        <figure className="mt-10 max-w-3xl overflow-hidden rounded-lg border border-line bg-surface">
          <div className="relative aspect-4/3">
            <Image
              src={NSSC_IMAGE.src}
              alt={NSSC_IMAGE.alt}
              {...boxProps(NSSC_IMAGE.src)}
              sizes="(max-width: 1024px) 100vw, 48rem"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <figcaption className="border-t border-line px-4 py-3 text-sm text-muted">
            Mill marking on a super duplex plate in our Mumbai stock: the grade and the mill are
            readable on the material itself.
          </figcaption>
        </figure>

        <h2 className="mt-12 text-2xl font-bold text-steel-900">Checking the material</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Thickness measured with a micrometer and composition read with a handheld XRF analyser.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INSPECTION_PHOTOS.map((photo) => (
            <li key={photo.src} className="relative aspect-4/3 overflow-hidden rounded-lg border border-line">
              <Image
                src={assetPath(photo.thumb)}
                alt={photo.alt}
                {...boxProps(photo.thumb)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="subtle">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-steel-900">
            Documentation for your inspection plan
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            Requirements vary considerably between industries. Aerospace and oil
            &amp; gas buyers typically need more than a standard mill certificate,
            and it is far cheaper to agree that at enquiry stage than after
            material has shipped.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Send us your inspection and test plan, or simply tell us the standard
            you are buying to, and we will confirm in writing what we can supply
            against it before you place an order.
          </p>
        </div>

        <div className="mt-10 max-w-3xl">
          <QuickEnquiry productName="Quality documentation" />
        </div>
      </Section>
    </>
  );
}

function CertificateCard({ cert }: { cert: Certification }) {
  const issued = formatDate(cert.issuedOn);
  const validUntil = formatDate(cert.expiresOn);

  return (
    <div className="flex flex-col rounded-lg border border-line bg-surface p-6">
      <h2 className="text-xl font-bold text-steel-900">{cert.name}</h2>
      <p className="mt-1 text-sm text-muted">{cert.standard}</p>

      <p className="mt-4 text-sm leading-relaxed text-steel-700">
        {cert.relevance}
      </p>

      <div className="mt-4 text-sm leading-relaxed text-muted">
        <h3 className="font-semibold text-steel-900">Scope</h3>
        <p className="mt-1">{cert.scope}</p>
      </div>

      <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
        {/* Rows are omitted, not blanked, when a value is genuinely unknown. */}
        {cert.certificateNumber && (
          <Row label="Certificate no." value={cert.certificateNumber} />
        )}
        {cert.issuedBy && <Row label="Issued by" value={cert.issuedBy} />}
        {issued && <Row label="Issued" value={issued} />}
        {validUntil && <Row label="Valid until" value={validUntil} />}
      </dl>

      {!cert.certificateNumber && (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Certificate number and validity are shown on the document itself.
        </p>
      )}

      <div className="mt-auto pt-6">
        <a
          href={assetPath(cert.documentPath)}
          target="_blank"
          rel="noopener"
          data-analytics="certificate_download"
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-steel-300 px-4 text-sm font-semibold text-steel-800 transition-colors hover:border-brand-500 hover:text-brand-700"
        >
          <svg
            width="16" height="16" viewBox="0 0 16 16" fill="none"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true"
          >
            <path d="M8 1v9" />
            <path d="M4.5 6.5L8 10l3.5-3.5" />
            <path d="M2 12v2h12v-2" />
          </svg>
          View certificate (PDF)
        </a>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium text-steel-900">{value}</dd>
    </div>
  );
}

function QualityPoint({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-steel-900">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
