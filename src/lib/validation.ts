import { z } from "zod";

/**
 * Enquiry validation.
 *
 * The same schema runs on the client for immediate feedback and again on the server
 * before anything is written. The server run is the one that counts — client
 * validation is a convenience, never a control.
 *
 * Kept deliberately short. Every extra required field on a B2B quote form costs
 * conversions, so only name, email, phone and requirement are mandatory.
 */

/**
 * Free-mail domains.
 *
 * Used to *flag* a lead for the sales team, never to reject one. Plenty of genuine
 * Indian SME buyers enquire from a Gmail address, and blocking them would lose real
 * business. Note the company's own published contacts include gmail addresses.
 */
const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com", "yahoo.com", "yahoo.co.in", "hotmail.com", "outlook.com",
  "rediffmail.com", "live.com", "aol.com", "protonmail.com", "icloud.com",
]);

export function isFreeEmailDomain(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  return domain ? FREE_EMAIL_DOMAINS.has(domain) : false;
}

export const INQUIRY_KINDS = [
  "quote",
  "contact",
  "download",
  "product_enquiry",
  /** The two-field "Get best price" CTA. */
  "quick_enquiry",
] as const;

export const inquirySchema = z.object({
  kind: z.enum(INQUIRY_KINDS).default("quote"),

  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "That name is too long."),

  company: z.string().trim().max(160).optional().or(z.literal("")),

  /**
   * Optional.
   *
   * Name and phone are the only required fields. Indian B2B buyers overwhelmingly
   * expect a callback or a WhatsApp message, and every extra required field on an
   * enquiry form costs conversions — which is precisely why the IndiaMART-style
   * CTA this mirrors asks for a mobile number and nothing else. A validated email
   * is still accepted and preferred where the buyer offers one.
   */
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .optional()
    .or(z.literal("")),

  // Permissive on purpose: international buyers write numbers many different ways,
  // and a strict pattern rejects real leads. Length and charset only.
  phone: z
    .string()
    .trim()
    .min(6, "Please enter a contact number.")
    .max(32)
    .regex(/^[+\d][\d\s\-()]*$/, "Please enter a valid phone number."),

  country: z.string().trim().max(80).optional().or(z.literal("")),

  productSlug: z.string().trim().max(160).optional().or(z.literal("")),
  productName: z.string().trim().max(200).optional().or(z.literal("")),

  quantity: z.string().trim().max(120).optional().or(z.literal("")),
  specification: z.string().trim().max(400).optional().or(z.literal("")),
  application: z.string().trim().max(200).optional().or(z.literal("")),

  /**
   * Optional, because the quick CTA carries the product name instead. The server
   * action synthesises a message from the product context when this is empty, so
   * the sales team never receives a lead with no subject.
   */
  message: z
    .string()
    .trim()
    .max(4000, "Please keep the message under 4000 characters.")
    .optional()
    .or(z.literal("")),

  // Honeypot. Real users never see this field, so any value means a bot.
  website: z.string().max(0).optional().or(z.literal("")),

  // Client render timestamp, used to reject instant submissions.
  renderedAt: z.coerce.number().optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

/** Minimum seconds between form render and submit. Humans take longer than this. */
export const MIN_FILL_SECONDS = 3;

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
    };

/** The text fields of a submitted form, minus the honeypot, for echoing back. */
export function submittedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "website") values[key] = value;
  }
  return values;
}
