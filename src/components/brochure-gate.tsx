"use client";

import { useActionState, useEffect, useRef, useSyncExternalStore } from "react";
import { useFocusFirstError } from "@/components/form-errors";
import { useFormStatus } from "react-dom";

import { ContactPanel } from "@/components/contact-panel";
import { submitInquiry } from "@/lib/actions";
import { FORMS_UNAVAILABLE, assetPath } from "@/lib/build-mode";
import { BROCHURE_PATH } from "@/lib/site";
import type { InquiryResult } from "@/lib/inquiry-result";

const UNLOCK_KEY = "rsh-brochure-unlocked";

/** Has this browser already submitted? Read from storage without a render-time mismatch. */
function useRemembered(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener("storage", notify);
      return () => window.removeEventListener("storage", notify);
    },
    () => {
      try {
        return localStorage.getItem(UNLOCK_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
}

/**
 * The brochure, released once the visitor leaves a contact number.
 *
 * Be clear about what this is. The site is static files, so the PDF is an
 * ordinary public file: the gate is a prompt for a lead, not access control.
 * Its address is not linked anywhere else and is excluded from robots.txt, but
 * anyone who knows it can fetch it. That is the right trade for a marketing
 * brochure; it would not be for anything confidential.
 *
 * A visitor who has already submitted is remembered on this browser, so a
 * returning buyer is not asked again.
 *
 * While the enquiry database function is off (see build-mode.ts) a submission
 * could not be saved, so the form is replaced by phone and email.
 */
export function BrochureGate() {
  if (FORMS_UNAVAILABLE) {
    return (
      <ContactPanel productName="the company brochure" className="max-w-xl" />
    );
  }
  return <GateForm />;
}

function GateForm() {
  const remembered = useRemembered();
  const [state, formAction] = useActionState<InquiryResult | null, FormData>(
    submitInquiry,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state);

  useEffect(() => {
    const field = formRef.current?.elements.namedItem("renderedAt");
    if (field instanceof HTMLInputElement) field.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (!state?.ok) return;
    try {
      localStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      /* ignore */
    }
  }, [state?.ok]);

  const unlocked = remembered || Boolean(state?.ok);

  if (unlocked) {
    return (
      <div role="status" className="max-w-xl rounded-lg border border-success/30 bg-success/5 p-6">
        <p className="text-lg font-semibold text-steel-900">Your brochure is ready</p>
        <p className="mt-1 text-sm text-muted">
          Thank you. Our sales team may call to ask what you are looking for.
        </p>
        <div className="mt-5">
          {/* A plain anchor: next/link would add the deployment base path a second time. */}
          <a
            href={assetPath(BROCHURE_PATH)}
            download
            className="inline-flex min-h-12 items-center justify-center rounded-md bg-brand-700 px-6 text-base font-semibold text-white transition-colors hover:bg-brand-800"
          >
            Download the brochure (PDF)
          </a>
        </div>
      </div>
    );
  }

  const errors = (state && !state.ok ? state.fieldErrors : undefined) ?? {};
  const kept = (name: string) => (state && !state.ok ? state.values?.[name] : undefined);

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="max-w-xl space-y-4 rounded-lg border border-line bg-surface-subtle p-6"
    >
      <input type="hidden" name="kind" value="download" />
      <input type="hidden" name="fullName" value="Brochure request" />
      <input type="hidden" name="productName" value="Company brochure" />
      <input type="hidden" name="message" value="Requested the company brochure." />
      <input type="hidden" name="renderedAt" defaultValue="" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="brochure-phone" className="text-sm font-semibold text-steel-700">
          Your mobile number
        </label>
        <input
          id="brochure-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          defaultValue={kept("phone")}
          placeholder="+91 81234 56789"
          aria-invalid={errors.phone ? true : undefined}
          aria-describedby={errors.phone ? "brochure-phone-error" : undefined}
          className="mt-1.5 min-h-11 w-full rounded-md border border-steel-300 bg-surface px-3 text-base aria-invalid:border-danger"
        />
        {errors.phone && (
          <p id="brochure-phone-error" className="mt-1 text-sm text-danger">
            {errors.phone}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="brochure-email" className="text-sm font-semibold text-steel-700">
          Email address <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="brochure-email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={kept("email")}
          placeholder="you@company.com"
          aria-invalid={errors.email ? true : undefined}
          className="mt-1.5 min-h-11 w-full rounded-md border border-steel-300 bg-surface px-3 text-base aria-invalid:border-danger"
        />
        {errors.email && <p className="mt-1 text-sm text-danger">{errors.email}</p>}
      </div>

      {state && !state.ok && !state.fieldErrors && (
        <p className="text-sm text-danger">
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

      <Submit />
      <p className="text-xs italic text-muted">
        Rest assured, your details are secure with us. We use them only to reply to you.
      </p>
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full rounded-md bg-brand-700 text-base font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
    >
      {pending ? "Sending…" : "Get the brochure"}
    </button>
  );
}
