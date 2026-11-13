import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy and Enquiry Data",
  description:
    "How Ramani Steel House collects, uses and stores the information you send through this website.",
  path: "/privacy",
});

/**
 * DRAFT — requires review by the company's legal adviser before launch.
 *
 * The factual content is accurate: it describes exactly what the `inquiries`,
 * `visitor_logs` and `call_clicks` tables actually store. What it cannot state
 * without input from the business is the retention period and the identity of the
 * data controller contact, both marked below.
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy"
      updated="31 August 2026"
      intro={`This policy explains what ${SITE.name} does with the information you send us through this website.`}
    >
      <LegalSection title="Information you give us">
        <p>
          When you submit an enquiry or quote request we collect the name, company,
          email address, phone number and country you enter, together with the
          product, quantity, specification and message you provide. We ask for this
          only so that our sales team can respond to your enquiry.
        </p>
      </LegalSection>

      <LegalSection title="Information collected automatically">
        <p>
          When you submit a form we also record the page you submitted it from, the
          referring page, any campaign parameters in the link you followed, your
          browser user agent and the time of submission. This tells us which pages
          and campaigns generate genuine enquiries.
        </p>
        <p>
          We record page views and clicks on our phone numbers in an anonymous
          visitor log. This log is not linked to your name unless you separately
          submit an enquiry.
        </p>
      </LegalSection>

      <LegalSection title="How we use it">
        <p>
          To respond to your enquiry, to quote for the material you asked about, to
          keep a record of our correspondence with you, and to understand which
          parts of this website are useful. We do not sell your information, and we
          do not use it for advertising unrelated to your enquiry.
        </p>
      </LegalSection>

      <LegalSection title="Who we share it with">
        <p>
          Your enquiry is stored in our database and sent to our sales team by
          email. We use third-party providers for website hosting, database storage
          and email delivery, who process this information on our behalf. We may
          share your details with a customer relationship management system that we
          operate.
        </p>
        <p>
          We do not share your information with anyone else except where we are
          required to by law.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep enquiry records for as long as we have an active or prospective
          business relationship with you, and for such period afterwards as is
          required for our records and by applicable law.
          {" "}
          <em>[CONTENT REQUIRED: confirm the retention period the business applies.]</em>
        </p>
      </LegalSection>

      <LegalSection title="Your choices">
        <p>
          You can ask us what information we hold about you, ask us to correct it,
          or ask us to delete it. Write to{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-brand-700 hover:underline">
            {SITE.email}
          </a>{" "}
          and we will respond.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          {SITE.name}, {SITE.address.line}, {SITE.address.city}{" "}
          {SITE.address.postalCode}, {SITE.address.state}, {SITE.address.country}.
          Email{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-brand-700 hover:underline">
            {SITE.email}
          </a>
          , telephone {SITE.phones[0]}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
