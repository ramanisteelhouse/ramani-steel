import Link from "next/link";

import { ButtonLink } from "@/components/ui";
import { SITE } from "@/lib/site";

const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/**
 * A short enquiry prompt placed between content sections.
 *
 * A buyer who has just read the chemistry table is closer to enquiring than one
 * who has just landed, and asking there costs them no scrolling. The wording is
 * passed in so each placement asks for what that section made them think about —
 * a size after the size table, a certificate after the composition limits —
 * rather than repeating one generic line down the page.
 */
export function CtaBand({
  heading,
  children,
  action = "Request an Offer",
  href = "#enquire",
}: {
  heading: string;
  children?: React.ReactNode;
  action?: string;
  href?: string;
}) {
  return (
    <aside className="mt-8 rounded-lg border border-cta-200 bg-cta-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="font-semibold text-steel-900">{heading}</p>
        {children && (
          <p className="mt-1 text-sm leading-relaxed text-muted">{children}</p>
        )}
      </div>
      <div className="mt-4 flex shrink-0 flex-wrap gap-3 sm:mt-0">
        <ButtonLink href={href}>{action}</ButtonLink>
        <a
          href={telHref(SITE.phones[0])}
          data-analytics="phone_click"
          className="inline-flex items-center justify-center rounded-md border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-steel-900 hover:border-brand-400"
        >
          Call {SITE.phones[0]}
        </a>
      </div>
    </aside>
  );
}

/**
 * The enquiry bar pinned to the bottom of the screen on phones.
 *
 * On a phone the enquiry form sits below every technical table, which is a long
 * way to scroll back from the middle of a chemistry chart. This keeps one tap to
 * a quote and one to a call from anywhere on the page. It is hidden from large
 * screens, where the enquiry panel is already beside the content.
 */
export function StickyEnquiryBar({ label }: { label: string }) {
  return (
    <>
      {/* Keeps the last section clear of the bar rather than under it. */}
      <div className="h-20 lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 p-3 backdrop-blur lg:hidden">
        <div className="flex gap-2">
          <Link
            href="#enquire"
            aria-label={`Request an Offer for ${label}`}
            className="flex-1 rounded-md bg-cta-600 px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Request an Offer
          </Link>
          <a
            href={telHref(SITE.phones[0])}
            data-analytics="phone_click"
            aria-label={`Call ${SITE.name} on ${SITE.phones[0]}`}
            className="rounded-md border border-line px-4 py-3 text-sm font-semibold text-steel-900"
          >
            Call
          </a>
        </div>
      </div>
    </>
  );
}
