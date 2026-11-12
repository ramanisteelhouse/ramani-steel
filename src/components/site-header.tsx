"use client";

import { assetPath } from "@/lib/build-mode";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { cx } from "@/components/ui";

/**
 * Site header.
 *
 * A client component only because of the mobile disclosure. The links themselves are
 * plain anchors, so navigation works before hydration and the whole nav is crawlable.
 */

type NavItem = { label: string; href: string };

export function SiteHeader({
  nav,
  phone,
}: {
  nav: NavItem[];
  phone: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();

  // The menu closes from the link's own click rather than from a pathname effect:
  // setting state in an effect to mirror a route change causes a cascading render,
  // and every way out of this menu goes through one of these links.
  const close = () => setOpen(false);

  // Escape closes it, which keyboard users expect from a disclosure.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="container-page">
        <div className="flex h-20 items-center justify-between gap-4 md:h-24">
          <Link href="/" aria-label="Ramani Steel House, home" className="shrink-0">
            {/*
              The logo, rendered from the vector master to WebP at two sizes. The SVG
              is 123 KB because it is a traced outline; these are 7 KB and 13 KB.
              The master stays in public/images/brand for print and the like.

              fetchPriority: the logo is above the fold on every page.
            */}
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size logo in two
                resolutions; next/image would add nothing here */}
            <img
              src={assetPath("/images/brand/logo-horizontal-1x.webp")}
              srcSet={`${assetPath("/images/brand/logo-horizontal-1x.webp")} 320w, ${assetPath("/images/brand/logo-horizontal-2x.webp")} 640w`}
              sizes="(min-width: 1280px) 304px, (min-width: 1024px) 228px, (min-width: 768px) 304px, 228px"
              alt="Ramani Steel House"
              width={640}
              height={135}
              fetchPriority="high"
              decoding="async"
              className="h-12 w-auto md:h-16 lg:h-12 xl:h-16"
            />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cx(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "text-brand-700 bg-brand-50"
                        : "text-steel-700 hover:text-brand-700 hover:bg-steel-50",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {phone && (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                data-analytics="phone_click"
                className="hidden whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold text-steel-700 hover:text-brand-700 md:inline-flex lg:hidden xl:inline-flex"
              >
                {phone}
              </a>
            )}
            <Link
              href="/request-quote"
              className="hidden whitespace-nowrap rounded-md bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 sm:inline-flex"
            >
              Request a Quote
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              className="inline-flex size-11 items-center justify-center rounded-md border border-line text-steel-700 lg:hidden"
            >
              <span className="sr-only">
                {open ? "Close main menu" : "Open main menu"}
              </span>
              <svg
                width="20" height="20" viewBox="0 0 20 20"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" aria-hidden="true"
              >
                {open ? (
                  <>
                    <path d="M4 4l12 12" />
                    <path d="M16 4L4 16" />
                  </>
                ) : (
                  <>
                    <path d="M3 6h14" />
                    <path d="M3 10h14" />
                    <path d="M3 14h14" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <nav
          id={menuId}
          aria-label="Main, mobile"
          className="border-t border-line bg-surface lg:hidden"
        >
          <ul className="container-page flex flex-col py-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cx(
                    "flex min-h-12 items-center border-b border-line/70 text-base font-medium",
                    isActive(item.href) ? "text-brand-700" : "text-steel-800",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Link
                href="/request-quote"
                onClick={close}
                className="flex min-h-12 items-center justify-center rounded-md bg-brand-600 px-4 font-semibold text-white"
              >
                Request a Quote
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
