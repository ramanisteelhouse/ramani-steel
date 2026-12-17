"use client";

import { SITE } from "@/lib/site";

/**
 * What stands in for an enquiry form in the static export.
 *
 * A dead form is worse than no form: a buyer fills it in, presses send, and the
 * lead goes nowhere. So the static preview shows the ways to reach the company
 * that do work without a server — phone and email, with the grade already in the
 * subject line — and says plainly that the form is unavailable here.
 */
export function ContactPanel({
  productName,
  tone = "light",
  className,
}: {
  productName?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  const subject = productName
    ? `Enquiry: ${productName}`
    : "Enquiry from your website";
  const body = productName
    ? `Please send an offer for ${productName}.\n\nForm / size:\nQuantity:\nStandard:\nDelivery location:\n`
    : "";

  return (
    <div
      className={`rounded-lg border p-6 ${
        dark ? "border-steel-600 bg-steel-800" : "border-line bg-surface"
      } ${className ?? ""}`}
    >
      <h2 className={`text-lg font-semibold ${dark ? "text-white" : "text-steel-900"}`}>
        {productName ? `Request an offer for ${productName}` : "Request an offer"}
      </h2>
      <p className={`mt-2 text-sm leading-relaxed ${dark ? "text-steel-300" : "text-muted"}`}>
        Call or email and we will confirm stock and sizes and send an offer. Please include
        the form, dimensions, quantity and the standard you work to.
      </p>

      <div className="mt-4 flex flex-col gap-2">
        {SITE.phones.map((phone) => (
          <a
            key={phone}
            href={`tel:${phone.replace(/[^+\d]/g, "")}`}
            data-analytics="phone_click"
            className={`rounded-md px-4 py-3 text-center text-sm font-semibold ${
              dark ? "bg-white text-steel-900" : "bg-cta-600 text-white"
            }`}
          >
            Call {phone}
          </a>
        ))}
        <a
          href={`mailto:${SITE.email}?subject=${encodeURIComponent(subject)}${
            body ? `&body=${encodeURIComponent(body)}` : ""
          }`}
          data-analytics="email_click"
          className={`rounded-md border px-4 py-3 text-center text-sm font-semibold ${
            dark
              ? "border-steel-600 text-white"
              : "border-line text-steel-900 hover:border-brand-400"
          }`}
        >
          Email {SITE.email}
        </a>
      </div>

      <p className={`mt-4 text-xs leading-relaxed ${dark ? "text-steel-300" : "text-muted"}`}>
        This is a static preview of the site, so the online enquiry form is not
        available here. On the live site the form sends straight to the sales desk.
      </p>
    </div>
  );
}
