import type { NextConfig } from "next";
import { LEGACY_REDIRECTS } from "./src/lib/redirects";

/**
 * Security headers.
 *
 * The CSP allows Google Fonts (stylesheet plus font files) because `next/font`
 * self-hosts at build time but the preconnect remains, and `'unsafe-inline'` for
 * styles because Tailwind and Next inject style tags. Scripts stay restricted to
 * self; add explicit hosts here when GA4 is wired up rather than loosening to '*'.
 */
const isDev = process.env.NODE_ENV === "development";

const CSP = [
  "default-src 'self'",
  // React's dev build uses eval() for stack reconstruction and fast refresh. It never
  // does in production, so the allowance is scoped to development only.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co",
  // The office map on /contact is a Google Maps embed.
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

/**
 * The static export, for the GitHub Pages preview.
 *
 * Pages serves files, not a Node server, so this build drops the enquiry server
 * action, the legacy redirects and the security headers, and replaces image
 * optimisation with pre-built sizes — none of which a static host can run. It is a preview of design and content
 * only; the real site needs a host that runs a server, or the enquiry forms stop
 * capturing leads. See src/lib/build-mode.ts.
 */
const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

/**
 * Pages serves a project site under /<repo>, so assets need that prefix.
 *
 * Normalised to a single leading slash: Git Bash rewrites a leading "/" in an
 * environment variable into a Windows path, so the variable is passed without one.
 */
const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const basePath = rawBasePath
  ? `/${rawBasePath.replace(/^\/+/, "").replace(/\/+$/, "")}`
  : "";

const staticExportConfig: NextConfig = {
  output: "export",
  // Pages resolves /products/titanium/ to index.html; without this the nested
  // routes 404.
  trailingSlash: true,
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  // No server to resize on request, so images are made at build time in two widths
  // and the loader picks between them. See src/lib/image-loader.ts.
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
  turbopack: {
    // Keeps the "use server" module out of the graph entirely — a static export
    // cannot compile a server action, so excluding it is what makes this build
    // possible at all.
    resolveAlias: { "@/lib/actions": "./src/lib/actions.static.ts" },
  },
};

const nextConfig: NextConfig = {
  poweredByHeader: false,

  // Local development with NEXT_PUBLIC_STATIC_FORMS=1 submits enquiries the way the
  // live site does: from the browser to the database's submit_enquiry() function,
  // using only the public key. Without it, development runs the server action, which
  // needs a service-role key for the exact project in NEXT_PUBLIC_SUPABASE_URL and
  // fails (with the generic "could not submit" message) if that key belongs to a
  // different one. The static export applies the same alias below.
  ...(process.env.NEXT_PUBLIC_STATIC_FORMS === "1"
    ? { turbopack: { resolveAlias: { "@/lib/actions": "./src/lib/actions.static.ts" } } }
    : {}),

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Supabase Storage, once product imagery is uploaded.
      { protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" },
    ],
  },

  // Neither redirects nor headers exist in a static export; Next ignores them
  // there, and the preview loses both.
  async redirects() {
    return staticExport ? [] : LEGACY_REDIRECTS;
  },

  async headers() {
    if (staticExport) return [];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
        ],
      },
    ];
  },
};

function staticConfig(): NextConfig {
  // Drop the server-only keys rather than leaving them to be ignored, which is
  // what Next warns about during an export build.
  const rest: NextConfig = { ...nextConfig };
  delete rest.redirects;
  delete rest.headers;
  return { ...rest, ...staticExportConfig };
}

export default staticExport ? staticConfig() : nextConfig;
