/**
 * The result of an enquiry submission, and the helper that echoes a form back.
 *
 * Kept apart from validation.ts on purpose. That file builds the full zod schema,
 * which the server action needs but the static site's browser code does not; if
 * the browser imports from it, the whole of zod ships with every page. This file
 * has no dependencies.
 */

export type InquiryResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Record<string, string>;
      /**
       * What the buyer typed, sent back with a validation error.
       *
       * The forms are uncontrolled, and React 19 resets an uncontrolled form once
       * its action finishes — success or not. Without this, one mistyped email
       * clears every other field and the buyer has to start again, which is a
       * lost enquiry. The forms feed these back in as each field's defaultValue.
       */
      values?: Record<string, string>;
      /**
       * A mailto: link carrying the enquiry, offered when the database could not be
       * reached. The static site has no server to retry from, so the buyer's own
       * mail app is the one route that cannot be down.
       */
      emailHref?: string;
    };

/**
 * "(022) 6636 2224" → "022 6636 2224".
 *
 * A number written with its area code in brackets first is a normal way to write
 * one, but both the form rules and the database's submit_enquiry() require it to
 * start with a digit or "+". Dropping that first pair of brackets satisfies both
 * without a database change.
 */
export function normalisePhone(phone: string): string {
  return phone.trim().replace(/^\(\s*(\+?\d+)\s*\)\s*/, "$1 ").trim();
}

/**
 * What the brochure form and the popup ask for on top of every other form's rules:
 * a company name and an email address. Both enquiry actions call this, so they
 * cannot drift. The brochure is known by its kind; the popup shares its kind with
 * the short "Get price" box, so it says so with a hidden "needsCompany" field.
 */
export function companyEmailErrors(formData: FormData, company: string, email: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (formData.get("kind") !== "download" && !formData.get("needsCompany")) return errors;
  if (company.trim().length < 2) errors.company = "Please enter your company name.";
  if (!email.trim()) errors.email = "Please enter your email address.";
  return errors;
}

/** A mailto: link that carries what the buyer typed, for when sending fails. */
export function enquiryMailto(to: string, formData: FormData): string {
  const get = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const field = (label: string, key: string) => (get(key) ? `${label}: ${get(key)}` : null);
  const lines = [
    get("message") || "Please quote for the material below.",
    "",
    field("Product", "productName"),
    field("Quantity", "quantity"),
    field("Specification", "specification"),
    "",
    field("Name", "fullName"),
    field("Company", "company"),
    field("Phone", "phone"),
    field("Email", "email"),
    field("Country", "country"),
  ].filter((line): line is string => line !== null);
  const subject = get("productName") ? `Enquiry: ${get("productName")}` : "Enquiry from ramanisteel.com";
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

/** The text fields of a submitted form, minus the honeypot, for echoing back. */
export function submittedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "website") values[key] = value;
  }
  return values;
}
