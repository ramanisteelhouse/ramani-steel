"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFocusFirstError } from "@/components/form-errors";
import { useFormStatus } from "react-dom";
import { submitInquiry } from "@/lib/actions";
import type { InquiryResult } from "@/lib/inquiry-result";
import { cx } from "@/components/ui";
import { ContactPanel } from "@/components/contact-panel";
import { FORMS_UNAVAILABLE } from "@/lib/build-mode";

/**
 * Two-field enquiry CTA.
 *
 * Modelled on the IndiaMART "Get best price" pattern, which converts because it
 * asks for almost nothing: a name and a mobile number, on the same line as the
 * product, with no page change. Everything else the sales team needs — which
 * product, which page, which campaign — is captured automatically.
 *
 * It posts to the same server action and the same `inquiries` table as the full
 * quote form, so a quick lead is not a second-class record; it just arrives with
 * fewer fields and a synthesised message.
 *
 * The full form still exists at /request-quote for buyers who want to specify
 * grade, size and tolerance up front.
 */
/**
 * The enquiry CTA, or a phone/email panel while the database function that
 * receives static-site enquiries has not been switched on (see build-mode.ts).
 *
 * The branch lives in a wrapper rather than inside the form so the form's hooks
 * are never called conditionally.
 */
export function QuickEnquiry(props: Parameters<typeof QuickEnquiryForm>[0]) {
  if (FORMS_UNAVAILABLE) {
    return (
      <ContactPanel
        productName={props.productName}
        tone={props.tone}
        className={props.className}
      />
    );
  }
  return <QuickEnquiryForm {...props} />;
}

function QuickEnquiryForm({
  productName,
  productSlug,
  className,
}: {
  /** What the buyer is enquiring about. Sent with the lead. */
  productName?: string;
  productSlug?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [state, formAction] = useActionState<InquiryResult | null, FormData>(
    submitInquiry,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state);
  const doneRef = useRef<HTMLDivElement>(null);

  // renderedAt is set here, not during render: these pages are statically
  // generated, so a render-time timestamp would be the build time.
  useEffect(() => {
    const field = formRef.current?.elements.namedItem("renderedAt");
    if (field instanceof HTMLInputElement) field.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (state?.ok) doneRef.current?.focus();
  }, [state?.ok]);

  if (state?.ok) {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className={cx("enquiry-panel rounded-lg p-5", className)}
      >
        <p className="font-semibold">Enquiry received</p>
        <p className={"mt-1 text-sm text-muted"}>
          Our sales team will call you shortly. For anything urgent, call{" "}
          <a href="tel:+912266362224" className="font-semibold underline">
            +91 22 6636 2224
          </a>
          .
        </p>
      </div>
    );
  }

  const errors = state?.fieldErrors ?? {};

  // Typed values handed back with a validation error — React 19 resets an
  // uncontrolled form after its action, even a failed one, which would otherwise
  // clear both fields on a single mistake. See InquiryResult.values.
  const kept = (name: string) => (state && !state.ok ? state.values?.[name] : undefined);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={cx("enquiry-panel rounded-lg p-5", className)}
      noValidate
    >
      <input type="hidden" name="kind" value="quick_enquiry" />
      <input type="hidden" name="renderedAt" defaultValue="" />
      {productName && <input type="hidden" name="productName" value={productName} />}
      {productSlug && <input type="hidden" name="productSlug" value={productSlug} />}

      {/* Honeypot */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className={"text-base font-semibold text-steel-900"}>
        {productName ? `Request an offer for ${productName}` : "Request an offer"}
      </p>
      <p className={"mt-1 text-sm text-muted"}>
        Name and mobile number is all we need. We will call you back.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <QuickField
          name="fullName"
          defaultValue={kept("fullName")}
          label="Your name"
          autoComplete="name"
          error={errors.fullName}
        />
        <QuickField
          name="phone"
          defaultValue={kept("phone")}
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={errors.phone}
        />
        <SubmitButton />
      </div>

      {state && !state.ok && !state.fieldErrors && (
        <p className={"mt-3 text-sm text-danger"}>
          {state.message}
          {state.emailHref && (
            <>
              {" "}
              <a href={state.emailHref} className="font-semibold underline">
                Email this enquiry instead
              </a>
              .
            </>
          )}
        </p>
      )}
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 rounded-md bg-cta-600 text-white hover:bg-cta-700 px-6 text-base font-semibold transition-colors disabled:opacity-60 sm:col-span-2"
    >
      {pending ? "Sending…" : "Request an Offer"}
    </button>
  );
}

function QuickField({
  name,
  label,
  error,
  ...rest
}: {
  name: string;
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `quick-${name}`;
  return (
    <div>
      {/* Label is visually hidden: the placeholder carries it in this compact
          layout, but a screen reader still needs the real thing. */}
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name={name}
        placeholder={label}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cx(
          "min-h-11 w-full rounded-md border px-3 text-base",
          "border-steel-300 bg-surface text-ink placeholder:text-muted",
          error && "border-danger",
        )}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className={"mt-1 text-sm text-danger"}>
          {error}
        </p>
      )}
    </div>
  );
}
