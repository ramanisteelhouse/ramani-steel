/**
 * Enquiry submission for a site with no server.
 *
 * next.config.ts aliases "@/lib/actions" to this module when building for GitHub
 * Pages, so the real actions file — which is a server action and cannot exist in
 * a static export — never enters the bundle. The form components call
 * submitInquiry() exactly as before; here it runs in the browser.
 *
 * What changed in the move, honestly:
 *
 *  - There is no secret to protect and no server to hold one. The browser calls
 *    the database's public submit_enquiry() function (migration 0005) with the
 *    anon key, which is meant to be public. That function — not this file — is
 *    what decides what a stranger may do: it validates, rate-limits and is the
 *    only write the anon role has. Validation here is a convenience that gives
 *    fast feedback; the database repeats every check.
 *
 *  - No notification email. Sending mail needs a server-held key. Enquiries land
 *    in the `inquiries` table (and the CRM outbox) and are read in Supabase.
 *
 *  - Attribution is reported by the browser, so it is only as trustworthy as the
 *    browser. The user agent is read by the database from the request itself.
 *
 * Plain fetch rather than supabase-js: one POST does not justify shipping a
 * client library to every product page.
 */
import { brochureErrors, enquiryMailto, normalisePhone, submittedValues, type InquiryResult } from "@/lib/inquiry-result";
import { SITE } from "@/lib/site";

const SUCCESS_MESSAGE =
  "Thank you. Your enquiry has been received and our sales team will contact you shortly.";

const GENERIC_FAILURE =
  "We could not submit your enquiry just now. Please try again, or call us on +91 22 6636 2224.";

const RATE_LIMITED =
  "You have sent several enquiries in a short time. Please wait a few minutes, or call us on +91 22 6636 2224.";

/** Mirrors MIN_FILL_SECONDS in validation.ts — a person cannot fill a form faster. */
const MIN_FILL_SECONDS = 3;

const KINDS = ["quote", "contact", "download", "product_enquiry", "quick_enquiry"];
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** The same rules as inquirySchema, kept small so zod is not shipped to browsers. */
function validate(values: {
  fullName: string;
  phone: string;
  email: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (values.fullName.length < 2) errors.fullName = "Please enter your name.";
  else if (values.fullName.length > 120) errors.fullName = "That name is too long.";

  if (values.phone.length < 6) errors.phone = "Please enter a contact number.";
  else if (values.phone.length > 32 || !/^[+\d][\d\s\-()]*$/.test(values.phone)) {
    errors.phone = "Please enter a valid phone number.";
  }

  if (values.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.message.length > 4000) {
    errors.message = "Please keep the message under 4000 characters.";
  }

  return errors;
}

export async function submitInquiry(
  _previous: InquiryResult | null,
  formData: FormData,
): Promise<InquiryResult> {
  const values = {
    fullName: text(formData, "fullName"),
    phone: normalisePhone(text(formData, "phone")),
    email: text(formData, "email").toLowerCase(),
    message: text(formData, "message"),
  };

  const fieldErrors = {
    ...brochureErrors(text(formData, "kind"), text(formData, "company"), values.email),
    ...validate(values),
  };
  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors,
      values: submittedValues(formData),
    };
  }

  // Honeypot and timing: answer as though it worked, so a bot learns nothing.
  if (text(formData, "website")) return { ok: true, message: SUCCESS_MESSAGE };
  const renderedAt = Number(text(formData, "renderedAt"));
  if (renderedAt && (Date.now() - renderedAt) / 1000 < MIN_FILL_SECONDS) {
    return { ok: true, message: SUCCESS_MESSAGE };
  }

  // Whatever goes wrong from here on, keep the buyer's text in the form and hand
  // them a ready-made email, so the enquiry is never lost to an outage.
  const failed = (message = GENERIC_FAILURE): InquiryResult => ({
    ok: false,
    message,
    values: submittedValues(formData),
    emailHref: enquiryMailto(SITE.email, formData),
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return failed();

  const kindValue = text(formData, "kind");
  const search = new URLSearchParams(window.location.search);

  const payload: Record<string, string> = {
    kind: KINDS.includes(kindValue) ? kindValue : "quote",
    full_name: values.fullName,
    phone: values.phone,
    email: values.email,
    message: values.message,
    company: text(formData, "company"),
    country: text(formData, "country"),
    product_slug: text(formData, "productSlug"),
    product_name: text(formData, "productName"),
    quantity: text(formData, "quantity"),
    specification: text(formData, "specification"),
    application: text(formData, "application"),
    source_path: window.location.pathname,
    referrer: document.referrer,
  };
  for (const utm of UTM_KEYS) payload[utm] = text(formData, utm) || search.get(utm) || "";

  // The quick CTA sends no message, so build one from the product context — a
  // lead with an empty subject line is one the sales team has to guess at.
  if (!payload.message) {
    payload.message = [
      payload.product_name
        ? `Enquiry about ${payload.product_name}.`
        : "General enquiry from the website.",
      payload.quantity ? `Quantity: ${payload.quantity}.` : null,
      payload.specification ? `Specification: ${payload.specification}.` : null,
      "Sent via the quick enquiry form. No message was entered.",
    ]
      .filter(Boolean)
      .join(" ");
  }

  try {
    const response = await fetch(`${url}/rest/v1/rpc/submit_enquiry`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ payload }),
    });

    if (!response.ok) return failed();

    const result = (await response.json()) as { ok?: boolean; error?: string; field?: string };

    if (result.ok) return { ok: true, message: SUCCESS_MESSAGE };
    if (result.error === "rate_limited") return failed(RATE_LIMITED);
    if (result.error === "invalid" && result.field) {
      return {
        ok: false,
        message: "Please check the highlighted fields.",
        fieldErrors: { [result.field]: "Please check this field." },
      };
    }
    return failed();
  } catch {
    // Offline, blocked, or the database is unreachable. Never show the buyer a
    // technical error — give them the phone number and an email that always work.
    return failed();
  }
}
