"use client";

import { assetPath } from "@/lib/build-mode";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cx } from "@/components/ui";
import type { MenuFamily, MenuLink, SiteMenu } from "@/lib/nav";

/**
 * Site header and menus.
 *
 * Materials opens a two-pane panel: the nine material families on the left, and the
 * grades of whichever family is hovered or focused on the right, so a buyer can
 * reach "Inconel 625" or "Titanium round bar" in two moves from any page. Industries,
 * Services and Company are simple dropdowns.
 *
 * Behaviour:
 *  - Opens on hover with a short close delay, so the pointer can cross the gap;
 *    also opens on click and keyboard (Enter, Space, Escape to close), because a
 *    menu that only works on hover does not work on a phone or a keyboard.
 *  - Every panel is in the page from the start and hidden with `invisible`, which
 *    takes it out of the tab order and the accessibility tree while closed but
 *    leaves its links in the HTML for search engines.
 *  - Closed by the link's own click rather than a route effect: every way out of a
 *    menu goes through one of its links.
 */

type MenuId = "materials" | "industries" | "services" | "company";

// The search box is loaded only when someone opens it, so it adds nothing to the
// page's first load.
const SearchDialog = dynamic(() => import("@/components/search-dialog").then((m) => m.SearchDialog), {
  ssr: false,
});

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export function SiteHeader({ menu, phone }: { menu: SiteMenu; phone: string | null }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuId | null>(null);
  const [open, setOpen] = useState<MenuId | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [family, setFamily] = useState(menu.materials[0]?.slug ?? "");
  const pathname = usePathname();
  const mobileId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const show = (id: MenuId) => {
    cancelClose();
    setOpen(id);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };
  const closeAll = useCallback(() => {
    cancelClose();
    setOpen(null);
    setMobileOpen(false);
  }, []);

  // Escape closes whichever menu is open; a click outside the header closes it too.
  useEffect(() => {
    if (!open && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeAll();
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeAll();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, mobileOpen, closeAll]);

  // "/" or Ctrl/Cmd+K opens search, unless the visitor is typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? "") || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const within = (...prefixes: string[]) =>
    prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const activeTop: Record<MenuId | "contact", boolean> = {
    materials: within("/products"),
    industries: within("/industries"),
    services: false,
    company: within("/about", "/quality", "/infrastructure", "/glossary"),
    contact: within("/contact"),
  };

  const topClass = (active: boolean, isOpen: boolean) =>
    cx(
      "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      active || isOpen
        ? "bg-brand-50 text-brand-700"
        : "text-steel-700 hover:bg-steel-50 hover:text-brand-700",
    );

  const activeFamily = menu.materials.find((f) => f.slug === family) ?? menu.materials[0];

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="container-page relative">
        <div className="flex h-20 items-center justify-between gap-4 md:h-24">
          <Link href="/" aria-label="Ramani Steel House, home" className="shrink-0" onClick={closeAll}>
            {/* The logo, rendered from the vector master to WebP at two sizes. The SVG
                is 123 KB because it is a traced outline; these are 7 KB and 13 KB.
                The master stays in public/images/brand for print and the like. */}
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

          {/* ------------------------------------------------------------ Desktop */}
          <nav aria-label="Main" className="hidden self-stretch lg:block">
            <ul className="flex h-full items-center gap-0.5">
              {/* Materials: two-pane panel, anchored to the header container */}
              <li
                className="flex h-full items-center"
                onMouseEnter={() => show("materials")}
                onMouseLeave={scheduleClose}
              >
                <MenuButton
                  label="Materials"
                  isOpen={open === "materials"}
                  className={topClass(activeTop.materials, open === "materials")}
                  onToggle={() => (open === "materials" ? setOpen(null) : show("materials"))}
                />
                <div
                  className={cx(
                    "absolute inset-x-0 top-full origin-top transition duration-150",
                    open === "materials"
                      ? "visible translate-y-0 opacity-100"
                      : "invisible -translate-y-1 opacity-0",
                  )}
                >
                  <div className="overflow-hidden rounded-b-xl border border-t-0 border-line bg-surface shadow-xl">
                    <div className="grid grid-cols-[17.5rem_1fr]">
                      <ul className="max-h-[min(72vh,36rem)] overflow-y-auto border-r border-line bg-surface-subtle p-2">
                        {menu.materials.map((f) => (
                          <li key={f.slug}>
                            <Link
                              href={f.href}
                              onClick={closeAll}
                              onMouseEnter={() => setFamily(f.slug)}
                              onFocus={() => setFamily(f.slug)}
                              className={cx(
                                "flex items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors",
                                f.slug === activeFamily?.slug
                                  ? "bg-surface text-brand-700 shadow-sm"
                                  : "text-steel-800 hover:bg-surface hover:text-brand-700",
                              )}
                            >
                              {f.label}
                              <Chevron className="-rotate-90 text-steel-400" />
                            </Link>
                          </li>
                        ))}
                        <li className="mt-2 border-t border-line pt-2">
                          <Link
                            href="/products"
                            onClick={closeAll}
                            className="block rounded-md px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-surface"
                          >
                            See every material →
                          </Link>
                        </li>
                      </ul>

                      <div className="max-h-[min(72vh,36rem)] overflow-y-auto p-6">
                        {menu.materials.map((f) => (
                          <FamilyPanel key={f.slug} family={f} active={f.slug === activeFamily?.slug} onNavigate={closeAll} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              <Dropdown
                id="industries"
                label="Industries"
                links={menu.industries}
                open={open}
                columns
                active={activeTop.industries}
                topClass={topClass}
                show={show}
                setOpen={setOpen}
                scheduleClose={scheduleClose}
                onNavigate={closeAll}
                footer={{ label: "All industries →", href: "/industries" }}
              />
              <Dropdown
                id="services"
                label="Services"
                links={menu.services}
                open={open}
                active={activeTop.services}
                topClass={topClass}
                show={show}
                setOpen={setOpen}
                scheduleClose={scheduleClose}
                onNavigate={closeAll}
              />
              <Dropdown
                id="company"
                label="Company"
                links={menu.company}
                open={open}
                active={activeTop.company}
                topClass={topClass}
                show={show}
                setOpen={setOpen}
                scheduleClose={scheduleClose}
                onNavigate={closeAll}
                alignRight
              />
              <li className="flex h-full items-center">
                <Link
                  href="/contact"
                  aria-current={activeTop.contact ? "page" : undefined}
                  className={topClass(activeTop.contact, false)}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                closeAll();
                setSearchOpen(true);
              }}
              aria-label="Search products"
              title="Search (press /)"
              className="inline-flex size-11 items-center justify-center rounded-md border border-line text-steel-700 hover:border-brand-400 hover:text-brand-700 xl:w-auto xl:gap-2 xl:px-3"
            >
              <SearchIcon />
              <span className="hidden text-sm font-medium xl:inline">Search</span>
            </button>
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
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? mobileId : undefined}
              className="inline-flex size-11 items-center justify-center rounded-md border border-line text-steel-700 lg:hidden"
            >
              <span className="sr-only">{mobileOpen ? "Close main menu" : "Open main menu"}</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                {mobileOpen ? (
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

      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}

      {/* -------------------------------------------------------------- Mobile */}
      {mobileOpen && (
        <nav id={mobileId} aria-label="Main, mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-surface lg:hidden">
          <ul className="container-page flex flex-col py-2">
            <MobileSection
              label="Materials"
              isOpen={mobileSection === "materials"}
              onToggle={() => setMobileSection(mobileSection === "materials" ? null : "materials")}
              links={[
                ...menu.materials.map((f) => ({ label: f.label, href: f.href })),
                { label: "See every material →", href: "/products" },
              ]}
              onNavigate={closeAll}
            />
            <MobileSection
              label="Industries"
              isOpen={mobileSection === "industries"}
              onToggle={() => setMobileSection(mobileSection === "industries" ? null : "industries")}
              links={[...menu.industries, { label: "All industries →", href: "/industries" }]}
              onNavigate={closeAll}
            />
            <MobileSection
              label="Services"
              isOpen={mobileSection === "services"}
              onToggle={() => setMobileSection(mobileSection === "services" ? null : "services")}
              links={menu.services}
              onNavigate={closeAll}
            />
            <MobileSection
              label="Company"
              isOpen={mobileSection === "company"}
              onToggle={() => setMobileSection(mobileSection === "company" ? null : "company")}
              links={menu.company}
              onNavigate={closeAll}
            />
            <li>
              <Link
                href="/contact"
                onClick={closeAll}
                className="flex min-h-12 items-center border-b border-line/70 text-base font-medium text-steel-800"
              >
                Contact
              </Link>
            </li>
            <li className="pt-4">
              <Link
                href="/request-quote"
                onClick={closeAll}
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

// --- Pieces -----------------------------------------------------------------

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M2.5 4.5L6 8l3.5-3.5" />
    </svg>
  );
}

function MenuButton({
  label, isOpen, className, onToggle,
}: {
  label: string;
  isOpen: boolean;
  className: string;
  onToggle: () => void;
}) {
  return (
    <button type="button" aria-expanded={isOpen} aria-haspopup="true" onClick={onToggle} className={className}>
      {label}
      <Chevron className={cx("transition-transform", isOpen && "rotate-180")} />
    </button>
  );
}

/** One family's grades, shown in the right pane of the Materials panel. */
function FamilyPanel({
  family, active, onNavigate,
}: {
  family: MenuFamily;
  active: boolean;
  onNavigate: () => void;
}) {
  const multi = family.groups.length > 1;
  return (
    <div className={active ? "block" : "hidden"}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
        <div className="min-w-0">
          <p className="text-base font-bold text-steel-900">{family.label}</p>
          <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-muted">{family.summary}</p>
        </div>
        <Link href={family.href} onClick={onNavigate} className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">
          View all {family.count} {family.count === 1 ? "grade" : "grades"} →
        </Link>
      </div>

      <div className={cx("mt-4", multi ? "grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3" : "")}>
        {family.groups.map((group, i) => (
          <div key={group.heading ?? i}>
            {group.heading && (
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-steel-500">{group.heading}</p>
            )}
            <ul className={cx(!multi && "columns-2 gap-x-6 xl:columns-3")}>
              {group.links.map((link) => (
                <li key={link.href} className="break-inside-avoid">
                  <Link
                    href={link.href}
                    onClick={onNavigate}
                    className="block rounded px-2 py-1 text-sm text-steel-800 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dropdown({
  id, label, links, open, active, topClass, show, setOpen, scheduleClose, onNavigate, columns, alignRight, footer,
}: {
  id: MenuId;
  label: string;
  links: MenuLink[];
  open: MenuId | null;
  active: boolean;
  topClass: (active: boolean, isOpen: boolean) => string;
  show: (id: MenuId) => void;
  setOpen: (id: MenuId | null) => void;
  scheduleClose: () => void;
  onNavigate: () => void;
  columns?: boolean;
  alignRight?: boolean;
  footer?: { label: string; href: string };
}) {
  const isOpen = open === id;
  return (
    <li className="relative flex h-full items-center" onMouseEnter={() => show(id)} onMouseLeave={scheduleClose}>
      <MenuButton label={label} isOpen={isOpen} className={topClass(active, isOpen)} onToggle={() => (isOpen ? setOpen(null) : show(id))} />
      <div
        className={cx(
          "absolute top-full origin-top transition duration-150",
          alignRight ? "right-0" : "left-0",
          isOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className={cx("rounded-b-xl border border-t-0 border-line bg-surface p-2 shadow-xl", columns ? "w-[28rem]" : "w-80")}>
          <ul className={cx(columns && "grid grid-cols-2 gap-x-2")}>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={onNavigate} className="block rounded-md px-3 py-2 hover:bg-brand-50">
                  <span className="block text-sm font-semibold text-steel-900">{link.label}</span>
                  {link.note && <span className="mt-0.5 block text-xs text-muted">{link.note}</span>}
                </Link>
              </li>
            ))}
          </ul>
          {footer && (
            <Link href={footer.href} onClick={onNavigate} className="mt-1 block border-t border-line px-3 pb-1.5 pt-2.5 text-sm font-semibold text-brand-700 hover:underline">
              {footer.label}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

function MobileSection({
  label, isOpen, onToggle, links, onNavigate,
}: {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
  links: MenuLink[];
  onNavigate: () => void;
}) {
  return (
    <li className="border-b border-line/70">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex min-h-12 w-full items-center justify-between text-base font-medium text-steel-800"
      >
        {label}
        <Chevron className={cx("transition-transform", isOpen && "rotate-180")} />
      </button>
      {isOpen && (
        <ul className="pb-2 pl-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={onNavigate} className="flex min-h-11 items-center text-[15px] text-steel-700">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
