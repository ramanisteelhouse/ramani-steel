import type { Metadata } from "next";
import { NOINDEX } from "@/lib/build-mode";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { EnquiryPopupLoader } from "@/components/enquiry-popup-loader";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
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
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  // Belt and braces with robots.txt: a disallowed page can still be indexed from
  // external links, but a noindex directive on the page itself cannot.
  ...(NOINDEX ? { robots: { index: false, follow: false } } : {}),
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Nickel Alloy, Stainless Steel & Titanium Supplier & Stockist`,
    template: `%s`, // pages already append the brand via buildMetadata
  },
  description: SITE.tagline,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  formatDetection: { telephone: true, address: true, email: true },
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION && {
    verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION },
  }),
};

/** Primary navigation. Mirrors the `navigation` table seeded in migration 0003. */
const NAV = [
  { label: "Products", href: "/products" },
  { label: "Industries", href: "/industries" },
  { label: "About", href: "/about" },
  { label: "Quality", href: "/quality" },
  { label: "Capability", href: "/infrastructure" },
  { label: "Contact", href: "/contact" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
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
        <SiteHeader nav={NAV} phone={SITE.phones[0]} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <EnquiryPopupLoader />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
