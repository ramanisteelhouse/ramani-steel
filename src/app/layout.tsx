import type { Metadata } from "next";
import { NOINDEX } from "@/lib/build-mode";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { EnquiryPopupLoader } from "@/components/enquiry-popup-loader";
import { FloatingContact } from "@/components/floating-contact";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { buildMenu } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { jsonLdGraph, organizationSchema, websiteSchema } from "@/lib/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  // Used only for UNS numbers and designations, never above the fold: no preload.
  preload: false,
});

export const metadata: Metadata = {
  // Belt and braces with robots.txt: a disallowed page can still be indexed from
  // external links, but a noindex directive on the page itself cannot.
  ...(NOINDEX ? { robots: { index: false, follow: false } } : {}),
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Nickel Alloy, Titanium & Stainless Steel Stockist in Mumbai`,
    template: `%s`, // pages already append the brand via buildMetadata
  },
  description: SITE.tagline,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  formatDetection: { telephone: true, address: true, email: true },
  // Ownership proofs for the search engines' webmaster tools. Bing asks that its
  // tag (and public/BingSiteAuth.xml) stay in place after verification.
  verification: {
    // Google Search Console's meta tag token. Public by design: it sits in the page HTML.
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "-xsmXFhS-5aKKoorbTP3eJL5Xf3N_84kAuV8j_pN8K0",
    other: { "msvalidate.01": "76798CF82C9D5D5538A6308DA3D94687" },
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The menu is built from the catalogue, so a grade added or withdrawn in the
  // database appears or disappears here on the next build.
  const menu = await buildMenu();

  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* Organization and WebSite are emitted once, site-wide. */}
        <JsonLd json={jsonLdGraph(organizationSchema(), websiteSchema())} />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to main content
        </a>

        {/* The header leads with the main number; the footer, contact page and call buttons list both. */}
        <SiteHeader menu={menu} phone={SITE.phones[0]} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <FloatingContact />
        <EnquiryPopupLoader />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
