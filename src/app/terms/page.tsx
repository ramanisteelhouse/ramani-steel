import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Website Terms and Quotation Basis",
  description:
    "Terms governing use of the Ramani Steel House website, including the basis on which product information and quotations are provided.",
  path: "/terms",
});

/**
 * DRAFT — requires review by the company's legal adviser before launch.
 *
 * Deliberately covers website use only. It does not attempt to state conditions of
 * sale, delivery terms, warranty or liability for supplied material: those are
 * commercial terms the business must provide, and inventing them here would create
 * a document customers could rely on. Marked below.
 */
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      path="/terms"
      updated="31 August 2026"
      intro={`These terms govern your use of this website. They are not the conditions on which ${SITE.name} sells material.`}
    >
      <LegalSection title="About this website">
        <p>
          This website is operated by {SITE.name}, a partnership firm with its office
          at {SITE.address.line}, {SITE.address.city} {SITE.address.postalCode},{" "}
          {SITE.address.state}, {SITE.address.country}.
        </p>
      </LegalSection>

      <LegalSection title="Product information">
        <p>
          Grade designations, standards and material descriptions on this website are
          published to help you identify the material you need. They are general
          information, not a specification for any particular order.
        </p>
        <p>
          The specification, chemical composition, mechanical properties and
          tolerances that apply to your order are those stated in the applicable
          standard and in the documentation supplied with the material. Where you
          need material to meet a particular standard or test requirement, tell us in
          writing at enquiry stage.
        </p>
      </LegalSection>

      <LegalSection title="Availability and quotations">
        <p>
          Stock availability changes continually and nothing on this website is an
          offer to sell. A quotation issued by our sales team, and valid for the
          period it states, is the basis on which we will supply.
        </p>
      </LegalSection>

      <LegalSection title="Conditions of sale">
        <p>
          Material supplied by {SITE.name} is sold on our conditions of sale, which
          are provided with our quotation and order acknowledgement.
          {" "}
          <em>
            [CONTENT REQUIRED: the business must supply its conditions of sale,
            including payment terms, delivery terms and warranty, for publication or
            for reference here.]
          </em>
        </p>
      </LegalSection>

      <LegalSection title="Trademarks">
        <p>
          Alloy names used on this website may be registered trademarks of their
          respective owners. They are used solely to identify the material
          specification supplied. {SITE.name} is an independent stockholder and is
          not affiliated with, endorsed by or sponsored by those trademark owners.
          The full attribution appears in the footer of every page.
        </p>
      </LegalSection>

      <LegalSection title="Website content">
        <p>
          The content of this website belongs to {SITE.name} unless stated otherwise.
          You may view and print pages for your own business use. You may not
          reproduce them commercially without our written permission.
        </p>
      </LegalSection>

      <LegalSection title="Governing law">
        <p>
          These terms are governed by the laws of India, and the courts at Mumbai
          shall have jurisdiction.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these terms: email{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-brand-700 hover:underline">
            {SITE.email}
          </a>{" "}
          or call {SITE.phones[0]}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
