"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef } from "react";
import { FormErrorSummary, useFocusFirstError } from "@/components/form-errors";
import { POWDER_MOQ } from "@/lib/powder-buyers";
import { useFormStatus } from "react-dom";
import { submitInquiry } from "@/lib/actions";
import type { InquiryResult } from "@/lib/inquiry-result";
import { Button, Notice, cx } from "@/components/ui";
import { ContactPanel } from "@/components/contact-panel";
import { FORMS_UNAVAILABLE } from "@/lib/build-mode";

/** Campaign parameters captured from the landing URL and attached to the lead. */
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

/**
 * Quote / enquiry form.
 *
 * Every field is required, as the company asks. The hidden "needsAll" field is what
 * makes the enquiry actions check them (requiredFieldErrors), so an asterisk here
 * is always backed by a check.
 *
 * UTM parameters are read from the URL and passed through as hidden fields so the
 * sales team can see which campaign produced a lead.
 */
/** The quote form, or a contact panel in the static export. See build-mode.ts. */
export function QuoteForm(props: Parameters<typeof QuoteFormFields>[0]) {
  if (FORMS_UNAVAILABLE) return <ContactPanel productName={props.productName} />;
  return <QuoteFormFields {...props} />;
}

function QuoteFormFields({
  productName,
  productSlug,
  kind = "quote",
  compact = false,
  applicationOptions,
}: {
  productName?: string;
  productSlug?: string;
  /** When given, the form asks "Your application" with these choices (powder enquiries). */
  applicationOptions?: readonly string[];
  kind?: "quote" | "contact" | "product_enquiry";
  compact?: boolean;
}) {
  const [state, formAction] = useActionState<InquiryResult | null, FormData>(
    submitInquiry,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state);
  const successRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  /**
   * Fill the hidden fields on mount by writing straight to the DOM.
   *
   * `renderedAt` has to be set here rather than during render: these pages are
   * statically generated, so a render-time `Date.now()` would bake in the build
   * timestamp and the timing check would pass for every submission, bot or not.
   * Written this way it is the moment the page became interactive in this browser.
   *
   * Without JavaScript both stay empty, and the server simply skips the timing
   * check rather than rejecting the enquiry.
   */
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const setValue = (name: string, value: string) => {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement) field.value = value;
    };

    setValue("renderedAt", String(Date.now()));

    const params = new URLSearchParams(window.location.search);
    // The weight calculator passes the size it worked out; the buyer can edit it.
    for (const [param, field] of [["spec", "specification"], ["qty", "quantity"]]) {
      const value = params.get(param);
      if (value) setValue(field, value.slice(0, 200));
    }
    for (const key of UTM_KEYS) {
      const value = params.get(key);
      if (value) setValue(key, value);
    }
  }, []);

  // Move focus to the confirmation so screen-reader users are told it worked.
  useEffect(() => {
    if (state?.ok) successRef.current?.focus();
  }, [state?.ok]);

  if (state?.ok) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-lg border border-success/30 bg-success/5 p-6"
      >
        <h3 className="text-lg font-semibold text-steel-900">Enquiry received</h3>
        <p className="mt-2 text-muted">{state.message}</p>
        <p className="mt-4 text-sm text-muted">
          If it is urgent, call{" "}
          <a className="font-semibold text-brand-700 hover:underline" href="tel:+912266362224">
            +91 22 6636 2224
          </a>
          .
        </p>
      </div>
    );
  }

  const errors = state?.fieldErrors ?? {};

  // What the buyer typed, handed back with a validation error. React 19 resets
  // an uncontrolled form after its action runs even when the action failed, so
  // without this one typo clears every field. See InquiryResult.values.
  const kept = (name: string) => (state && !state.ok ? state.values?.[name] : undefined);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="needsAll" value="1" />
      {productName && <input type="hidden" name="productName" value={productName} />}
      {productSlug && <input type="hidden" name="productSlug" value={productSlug} />}

      {/* Populated on mount by the effect above; empty without JavaScript. */}
      <input type="hidden" name="renderedAt" defaultValue="" />
      {UTM_KEYS.map((key) => (
        <input key={key} type="hidden" name={key} defaultValue="" />
      ))}

      {/* Honeypot. Hidden from people, offered to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${baseId}-website`}>Website</label>
        <input id={`${baseId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state && !state.ok && !state.fieldErrors && (
        <Notice tone="warning">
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
        </Notice>
      )}

      <div className={cx("grid gap-4", !compact && "sm:grid-cols-2")}>
        <Field id={`${baseId}-name`} name="fullName" defaultValue={kept("fullName")} label="Your name" required error={errors.fullName} autoComplete="name" />
        <Field id={`${baseId}-company`} name="company" defaultValue={kept("company")} required label="Company" error={errors.company} autoComplete="organization" />
        <Field id={`${baseId}-email`} name="email" defaultValue={kept("email")} required label="Work email" type="email" error={errors.email} autoComplete="email" inputMode="email" />
        <Field id={`${baseId}-phone`} name="phone" defaultValue={kept("phone")} label="Phone" type="tel" required error={errors.phone} autoComplete="tel" inputMode="tel" />
      </div>

      {productName && (
        <div className="rounded-md border border-line bg-surface-subtle px-4 py-3 text-sm">
          <span className="text-muted">Enquiring about </span>
          <span className="font-semibold text-steel-900">{productName}</span>
        </div>
      )}

      <div className={cx("grid gap-4", !compact && "sm:grid-cols-2")}>
        <Field id={`${baseId}-quantity`} name="quantity" defaultValue={kept("quantity")} required label="Quantity required" hint={applicationOptions ? `Minimum order ${POWDER_MOQ}` : "e.g. 500 kg, 2 MT"} error={errors.quantity} />
        <Field id={`${baseId}-country`} name="country" defaultValue={kept("country")} required label="Country" error={errors.country} autoComplete="country-name" />
      </div>

      {applicationOptions && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${baseId}-application`} className="text-sm font-semibold text-steel-800">
            Your application <span className="text-danger">*</span>
          </label>
          {/* A select ignores a changed defaultValue once mounted, so after a failed
              submit it is remounted with the kept choice as its key. */}
          <select
            key={`application-${kept("application") ?? ""}`}
            id={`${baseId}-application`}
            name="application"
            required
            defaultValue={kept("application") ?? ""}
            aria-invalid={errors.application ? true : undefined}
            aria-describedby={errors.application ? `${baseId}-application-error` : undefined}
            className={cx(
              "min-h-11 rounded-md border bg-surface px-3 py-2.5 text-base text-ink",
              errors.application ? "border-danger" : "border-steel-300",
            )}
          >
            <option value="">Choose one</option>
            {applicationOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          {errors.application && (
            <p id={`${baseId}-application-error`} className="text-sm text-danger">{errors.application}</p>
          )}
        </div>
      )}

      <Field id={`${baseId}-spec`} name="specification" defaultValue={kept("specification")} required label="Size or specification" hint="Thickness, width, length, grade or standard" error={errors.specification} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${baseId}-message`} className="text-sm font-semibold text-steel-800">
          Your requirement <span className="text-danger">*</span>
        </label>
        {applicationOptions && (
          <p className="text-xs text-muted">
            Tell us the grade, the process and whether you want a sample before a bulk order.
          </p>
        )}
        <textarea
          id={`${baseId}-message`}
          name="message"
          required
          defaultValue={kept("message")}
          rows={4}
          aria-describedby={errors.message ? `${baseId}-message-error` : undefined}
          aria-invalid={errors.message ? true : undefined}
          className={cx(
            "rounded-md border bg-surface px-3 py-2.5 text-base text-ink",
            errors.message ? "border-danger" : "border-steel-300",
          )}
        />
        {errors.message && (
          <p id={`${baseId}-message-error`} className="text-sm text-danger">{errors.message}</p>
        )}
      </div>

      <FormErrorSummary state={state} />

      <SubmitButton />

      <p className="text-xs leading-relaxed text-muted">
        We use your details only to respond to this enquiry. See our{" "}
        <Link href="/privacy" className="underline hover:text-brand-700">privacy policy</Link>.
      </p>
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Sending…" : "Request an Offer"}
    </Button>
  );
}

function Field({
  id, name, label, type = "text", required = false, error, hint, ...rest
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  error?: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-steel-800">
        {label} {required && <span className="text-danger">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={cx(
          "min-h-11 rounded-md border bg-surface px-3 py-2.5 text-base text-ink",
          error ? "border-danger" : "border-steel-300",
        )}
        {...rest}
      />
      {hint && !error && (
        <p id={hintId} className="text-xs text-muted">{hint}</p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger">{error}</p>
      )}
    </div>
  );
}
