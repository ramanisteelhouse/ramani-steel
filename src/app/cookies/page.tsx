import Link from "next/link";
import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";
import { buildMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Cookie Policy: What This Site Stores",
  description:
    "What this website stores in your browser, and why. Ramani Steel House does not use advertising or cross-site tracking cookies.",
  path: "/cookies",
});

/**
 * Accurate as built.
 *
 * The site currently sets no advertising or cross-site tracking cookies, and there
 * is no consent banner because none is needed for what it does. If GA4 is enabled,
 * this page and the consent position both have to be revisited — see the note in
 * the analytics section below.
 */
export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      path="/cookies"
      updated="31 August 2026"
      intro="This page explains what this website stores in your browser."
    >
      <LegalSection title="What we use">
        <p>
          This website does not use advertising cookies, and it does not track you
          across other websites.
        </p>
        <p>
          We store a randomly generated visitor identifier so that we can count
          visits and see which pages lead to enquiries. It contains no personal
          information and is not shared with advertisers.
        </p>
      </LegalSection>

      <LegalSection title="Analytics">
        <p>
          We keep our own record of page views and of clicks on our phone numbers, so
          that we can tell which pages are useful to buyers. This record is anonymous
          unless you separately submit an enquiry form.
        </p>
      </LegalSection>

      <LegalSection title="Forms">
        <p>
          When you submit an enquiry, your browser sends the details you entered
          along with the page you submitted from. This is described in our{" "}
          <Link href="/privacy" className="font-semibold text-brand-700 hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Managing cookies">
        <p>
          You can clear or block cookies through your browser settings. Nothing on
          this website depends on them; browsing and submitting an enquiry will still
          work.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions: email{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-brand-700 hover:underline">
            {SITE.email}
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
