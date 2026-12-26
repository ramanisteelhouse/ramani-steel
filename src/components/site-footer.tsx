import Link from "next/link";
import { TITANIUM_FORM_SLUGS, TITANIUM_FORMS, titaniumFormPath } from "@/lib/titanium-forms";
import { VERIFIED_LISTINGS, SITE, TRADEMARK_DISCLAIMER, yearsInBusiness } from "@/lib/site";
import { getTopCategories, getIndustries } from "@/lib/data";

/**
 * Site footer.
 *
 * Doubles as a crawlable internal-link hub: every top-level category and industry is
 * one hop from any page. Fields the business has not supplied (GST, social profiles)
 * are omitted rather than shown as a placeholder.
 */
export async function SiteFooter() {
  const [categories, industries] = await Promise.all([
    getTopCategories(),
    getIndustries(),
  ]);

  const year = new Date().getFullYear();
  const { address } = SITE;

  return (
    <footer className="mt-auto bg-steel-800 text-steel-200">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-bold text-white">{SITE.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-steel-300">
              Supplier and stockist of nickel alloys, stainless steel, titanium,
              duplex and super duplex since {SITE.foundedYear}. Manufacturer of
              nickel strips and busbars.
            </p>

            <address className="mt-5 not-italic text-sm leading-relaxed text-steel-300">
              {address.line}
              <br />
              {address.city} {address.postalCode}
              <br />
              {address.state}, {address.country}
            </address>

            <div className="mt-3 flex flex-col text-sm">
              {[...SITE.phones, ...SITE.mobiles].map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  data-analytics="phone_click"
                  className="inline-block py-1.5 text-steel-200 hover:text-white"
                >
                  {phone}
                </a>
              ))}
              {SITE.emails.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email}`}
                  data-analytics="email_click"
                  className="inline-block py-1.5 text-steel-200 hover:text-white"
                >
                  {email}
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Products">
            {categories.map((c) => (
              <FooterLink key={c.slug} href={`/products/${c.slug}`}>
                {c.name}
              </FooterLink>
            ))}
            {/* Titanium is bought by form; these are links to the pages for each,
                present on every page of the site. */}
            {TITANIUM_FORM_SLUGS.map((slug) => (
              <FooterLink key={slug} href={titaniumFormPath(slug)}>
                {TITANIUM_FORMS[slug].plural}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Industries">
            {industries.map((i) => (
              <FooterLink key={i.slug} href={`/industries/${i.slug}`}>
                {i.name}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title="Company">
            <FooterLink href="/about">About us</FooterLink>
            <FooterLink href="/quality">Quality &amp; certifications</FooterLink>
            <FooterLink href="/glossary">Glossary</FooterLink>
            <FooterLink href="/weight-calculator">Weight calculator</FooterLink>
            <FooterLink href="/infrastructure">Capability</FooterLink>
            <FooterLink href="/contact">Contact</FooterLink>
            <FooterLink href="/request-quote">Request an Offer</FooterLink>
            <FooterLink href="/brochure">Download brochure</FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-12 border-t border-steel-700 pt-8">
          <p className="text-xs leading-relaxed text-steel-300">
            {TRADEMARK_DISCLAIMER}
          </p>

          {/* Statutory registrations. Indian B2B buyers look for these, and each
              is verified against its government certificate. */}
          {(SITE.gstNumber || SITE.iecCode) && (
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-xs text-steel-300">
              {SITE.gstNumber && (
                <div className="flex gap-2">
                  <dt>GSTIN</dt>
                  <dd className="designation text-steel-200">{SITE.gstNumber}</dd>
                </div>
              )}
              {SITE.iecCode && (
                <div className="flex gap-2">
                  <dt>IEC</dt>
                  <dd className="designation text-steel-200">{SITE.iecCode}</dd>
                </div>
              )}
              {SITE.panNumber && (
                <div className="flex gap-2">
                  <dt>PAN</dt>
                  <dd className="designation text-steel-200">{SITE.panNumber}</dd>
                </div>
              )}
            </dl>
          )}


          {/*
            The same company, on the platforms buyers already check.

            These are the profiles fed to Organization sameAs, so the listing,
            the certificate and this site describe one entity rather than three
            similarly-named ones. Identity on each was matched against the
            company's own documents before it was listed — see site.ts.
          */}
          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider text-steel-300">
              Also listed on
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {VERIFIED_LISTINGS.map((listing) => (
                <li key={listing.platform}>
                  <a
                    href={listing.url}
                    rel="noopener"
                    className="inline-block py-2 text-xs text-steel-300 underline-offset-2 hover:text-white hover:underline"
                  >
                    {listing.platform}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex flex-col gap-3 text-xs text-steel-300 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {SITE.name}. {yearsInBusiness()} years in metals.
            </p>
            <div className="flex gap-4">
              <Link href="/privacy" className="inline-block py-2 hover:text-white">Privacy</Link>
              <Link href="/terms" className="inline-block py-2 hover:text-white">Terms</Link>
              <Link href="/cookies" className="inline-block py-2 hover:text-white">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
        {title}
      </h2>
      <ul className="mt-4 flex flex-col gap-2">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="inline-block py-1.5 text-sm text-steel-300 hover:text-white">
        {children}
      </Link>
    </li>
  );
}
