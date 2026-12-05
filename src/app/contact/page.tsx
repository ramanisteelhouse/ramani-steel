import Link from "next/link";
import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { QuoteForm } from "@/components/quote-form";
import { Section, SectionHeading } from "@/components/ui";
import {
  absoluteUrl, breadcrumbSchema, buildMetadata, jsonLdGraph,
} from "@/lib/seo";
import { LOCATIONS, SITE, yearsInBusiness } from "@/lib/site";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact" },
];

export const metadata: Metadata = buildMetadata({
  title: "Contact Ramani Steel House, Mumbai",
  description:
    "Ramani Steel House, 65/73 C.P. Tank Road, Mumbai 400004. Call +91 22 6636 2224 or send us your material requirement.",
  path: "/contact",
});

/**
 * LocalBusiness for the Mumbai office.
 *
 * `openingHours` is deliberately absent — trading hours have not been supplied, and
 * publishing wrong hours sends buyers to a closed office.
 */
function localBusinessSchema() {
  const { address } = SITE;
  return {
    "@type": "LocalBusiness",
    "@id": `${SITE.url}#localbusiness`,
    name: SITE.name,
    url: absoluteUrl("/contact"),
    telephone: SITE.phones[0],
    email: SITE.email,
    hasMap: SITE.mapUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: address.line,
      addressLocality: address.city,
      addressRegion: address.state,
      postalCode: address.postalCode,
      addressCountry: address.countryCode,
    },
  };
}

export default function ContactPage() {
  const { address } = SITE;

  return (
    <>
      <JsonLd
        json={jsonLdGraph(breadcrumbSchema(TRAIL), localBusinessSchema())}
      />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="Contact"
              title="Talk to our sales team"
              description="Call, email, or send the form and we will come back to you."
            />

            <div className="mt-10 space-y-8">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                  Office
                </h2>
                <address className="mt-3 not-italic leading-relaxed text-steel-800">
                  {SITE.name}
                  <br />
                  {address.line}
                  <br />
                  {address.city} {address.postalCode}
                  <br />
                  {address.state}, {address.country}
                </address>
                <a
                  href={SITE.mapUrl}
                  target="_blank"
                  rel="noopener"
                  data-analytics="directions_click"
                  className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline"
                >
                  Get directions on Google Maps
                </a>
              </div>

              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                  Phone
                </h2>
                <div className="mt-3 flex flex-col gap-1.5">
                  {[...SITE.phones, ...SITE.mobiles].map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      data-analytics="phone_click"
                      className="text-lg font-semibold text-brand-700 hover:underline"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                  Email
                </h2>
                <div className="mt-3 flex flex-col gap-1.5">
                  {SITE.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      data-analytics="email_click"
                      className="text-lg font-semibold text-brand-700 hover:underline"
                    >
                      {email}
                    </a>
                  ))}
                </div>
              </div>

              {SITE.whatsapp && (
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                    WhatsApp
                  </h2>
                  <a
                    href={`https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}`}
                    data-analytics="whatsapp_click"
                    rel="noopener"
                    className="mt-3 inline-block text-lg font-semibold text-brand-700 hover:underline"
                  >
                    Message us on WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-surface-subtle p-6 md:p-8">
            <h2 className="text-xl font-bold text-steel-900">Send a message</h2>
            <p className="mt-2 text-sm text-muted">
              For pricing, use{" "}
              <Link href="/request-quote" className="font-semibold text-brand-700 hover:underline">
                request a quote
              </Link>{" "}
              instead. It asks for the details we need to quote quickly.
            </p>
            <div className="mt-6">
              <QuoteForm kind="contact" compact />
            </div>
          </div>
        </div>
      </Section>

      <Section aria-labelledby="locations-heading">
        <h2 id="locations-heading" className="text-2xl font-bold text-steel-900">
          Our offices and works
        </h2>
        <p className="mt-3 max-w-3xl text-muted">
          {SITE.name} has traded from C.P. Tank Road, Mumbai since {SITE.foundedYear}, and has
          imported and supplied nickel alloys, stainless steel and titanium for {yearsInBusiness()}
          years. Write to the head office for quotations and documents. Its address is the one
          on our ISO 9001:2015 certificate.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {LOCATIONS.map((location) => (
            <div key={location.label} className="rounded-lg border border-line p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-600">
                {location.label}
              </h3>
              <address className="mt-3 not-italic leading-relaxed text-steel-800">
                {location.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted">
          {SITE.gstNumber && <>GST {SITE.gstNumber}. </>}
          {SITE.iecCode && <>Importer-exporter code {SITE.iecCode}. </>}
          Looking for certificates or a printed company profile? See our{" "}
          <Link href="/quality" className="font-semibold text-brand-700 hover:underline">
            quality certificates
          </Link>{" "}
          or{" "}
          <Link href="/brochure" className="font-semibold text-brand-700 hover:underline">
            download the brochure
          </Link>
          .
        </p>
        {SITE.reviewUrl && (
          <p className="mt-3 text-sm text-muted">
            Bought from us before?{" "}
            <a
              href={SITE.reviewUrl}
              target="_blank"
              rel="noopener"
              data-analytics="review_click"
              className="font-semibold text-brand-700 hover:underline"
            >
              Review us on Google
            </a>
            .
          </p>
        )}
      </Section>

      <Section aria-labelledby="send-heading">
        <div className="max-w-3xl">
          <h2 id="send-heading" className="text-2xl font-bold text-steel-900">
            What to send with your enquiry
          </h2>
          <p className="mt-3 leading-relaxed text-muted">
            You do not need every detail to start. Send what you have and we will ask for
            the rest. The quickest quote usually comes with these:
          </p>
          <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed text-muted">
            <li>The grade or the standard you buy to, for example ASTM A240 for stainless plate.</li>
            <li>The form and size: sheet, plate, round bar, strip or coil, with thickness, width, length or diameter.</li>
            <li>The quantity in kilograms or metric tonnes, and whether it is a one-off or a repeat order.</li>
            <li>The delivery country and the port or city, so freight can be included.</li>
            <li>Any documents the order needs, such as a mill test certificate, a traceability record or an inspection plan.</li>
          </ul>
          <p className="mt-6 leading-relaxed text-muted">
            For urgent material, call the office. For a photo of a marked piece, or a quick
            question about stock, WhatsApp is often the fastest route. Exporting and importing
            are within the scope of our ISO 9001:2015 and AS9120:2018 certificates, so tell us
            the destination when you enquire.
          </p>
        </div>
      </Section>

      <Section tone="subtle" aria-labelledby="map-heading">
        <h2 id="map-heading" className="text-xl font-bold text-steel-900">
          Find us
        </h2>
        <div className="mt-6">
          <div className="overflow-hidden rounded-lg border border-line">
            <iframe
              src={SITE.mapEmbedUrl}
              title={`Map showing ${SITE.name}, ${address.line}, ${address.city}`}
              className="block h-80 w-full lg:h-full lg:min-h-[28rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </Section>
    </>
  );
}
