import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Served at /og-default.png — the extension matters: a static host picks the
// Content-Type from it, and an extensionless file comes back as
// application/octet-stream, which a social scraper may refuse to show.
//
// Generated once at build time and cached — this route takes no request input,
// so every hit renders the identical PNG.
export const dynamic = "force-static";

/**
 * The sitewide fallback social-share card.
 *
 * Most pages set a specific `ogImage` — a real photograph of the grade or
 * category they cover, via generateMetadata() in each route. This exists for the
 * ones that cannot: /about, /quality, /contact and the other pages with no
 * single product photo to represent them. Its URL is what buildMetadata() uses
 * when no page-specific image is passed.
 *
 * Not built as an app/opengraph-image.tsx file-convention route, deliberately:
 * that convention's image takes precedence over a page's own generateMetadata()
 * wherever Next decides it applies — confirmed by testing here, and confirmed to
 * not simply layer in as a fallback once a page's own `openGraph` object exists,
 * which every page's buildMetadata() call already sets. A plain route the
 * fallback branch links to, exactly like any other ogImage URL, has no such
 * override risk: it appears only where a page passes nothing else.
 *
 * No external font fetch, matching the same reasoning that keeps the 3D hero's
 * environment built from in-scene Lightformers rather than a fetched HDR — this
 * renders at build time and should not depend on a network request succeeding.
 * Satori's built-in default font is what's used as a result.
 */
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1013",
          backgroundImage:
            "radial-gradient(120% 90% at 75% 15%, rgba(62,92,102,0.55), transparent 60%)",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 18,
              fontSize: 76,
              fontWeight: 700,
              letterSpacing: 6,
              color: "#ffffff",
            }}
          >
            RAMANI
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 6,
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: 14,
              color: "#9fb0b8",
            }}
          >
            STEEL HOUSE
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              maxWidth: 980,
              fontSize: 40,
              lineHeight: 1.3,
              fontWeight: 600,
              color: "#ffffff",
            }}
          >
            Nickel Alloys, Titanium and Stainless Steel, in stock.
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 26,
              color: "#c6a45c",
            }}
          >
            <div style={{ display: "flex", width: 10, height: 10, borderRadius: 5, background: "#c6a45c" }} />
            Established {SITE.foundedYear} · {SITE.address.city}, {SITE.address.country}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
