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
    };

/** The text fields of a submitted form, minus the honeypot, for echoing back. */
export function submittedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && key !== "website") values[key] = value;
  }
  return values;
}
