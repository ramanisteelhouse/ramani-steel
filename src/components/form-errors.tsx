"use client";

import { useEffect, type RefObject } from "react";
import type { InquiryResult } from "@/lib/inquiry-result";

/**
 * Makes a rejected submission impossible to miss.
 *
 * The enquiry forms validate themselves (they are noValidate), and an invalid field
 * gets its message under the field. On a phone, or on any long form, that field is
 * often off screen above the Send button, so the visitor presses Send, sees nothing
 * change and concludes the button is broken. These two pieces close that gap:
 *
 *  - useFocusFirstError scrolls the first invalid field into view and focuses it.
 *  - FormErrorSummary prints what needs fixing next to the Send button, where the
 *    visitor is looking, as a live region screen readers announce.
 */
export function useFocusFirstError(
  formRef: RefObject<HTMLFormElement | null>,
  state: InquiryResult | null,
) {
  useEffect(() => {
    if (!state || state.ok || !state.fieldErrors) return;
    const field = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (!field) return;
    field.scrollIntoView({ block: "center", behavior: "smooth" });
    field.focus({ preventScroll: true });
  }, [state, formRef]);
}

const GENERIC: Record<string, string> = {
  fullName: "Please enter your name.",
  phone: "Please enter a valid phone number.",
  email: "Please enter a valid email address.",
};

export function FormErrorSummary({ state, dark = false }: { state: InquiryResult | null; dark?: boolean }) {
  if (!state || state.ok || !state.fieldErrors) return null;
  const messages = Object.entries(state.fieldErrors).map(
    ([field, message]) => (message && message !== "Please check this field." ? message : GENERIC[field] ?? "Please check the highlighted field."),
  );
  if (messages.length === 0) return null;

  return (
    <div
      role="alert"
      className={`rounded-md border px-4 py-3 text-sm ${dark ? "border-accent-400 bg-white/10 text-white" : "border-danger/40 bg-danger/5 text-danger"}`}
    >
      <p className="font-semibold">Please fix this before sending:</p>
      <ul className="mt-1 list-disc pl-5">
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
