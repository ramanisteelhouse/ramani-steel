"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { useFocusFirstError } from "@/components/form-errors";
import { useFormStatus } from "react-dom";
import { usePathname } from "next/navigation";

import { ContactPanel } from "@/components/contact-panel";
import { submitInquiry } from "@/lib/actions";
import { FORMS_UNAVAILABLE } from "@/lib/build-mode";
import { SITE } from "@/lib/site";
import type { InquiryResult } from "@/lib/inquiry-result";

/**
 * The "Leaving so soon?" enquiry popup.
 *
 * When it opens by itself
 *  - on a desktop, when the pointer leaves through the top of the window (the
 *    visitor is heading for the tabs or the address bar), or
 *  - on any device, once the visitor has read 40% of the page, or has stayed 25
 *    seconds.
 * Never in the first 10 seconds, never twice in a session, and not again for
 * three days after it is closed (a month after an enquiry is sent).
 *
 * A "Request an Offer" button stays at the corner of the page and opens the same form
 * whenever the visitor wants it, so the form is always reachable even once the
 * popup has been dismissed.
 *
 * Why not on landing: Google demotes pages that cover the content with a popup
 * the moment a visitor arrives from search. This waits until the page has been
 * read, is dismissed with Esc, the close button or a click outside, and on a
 * phone sits at the bottom of the screen instead of covering it.
 *
 * It is left out of the pages where a form is already the page (quote, contact,
 * brochure) and the legal pages.
 */
const SUPPRESSED = /^\/(request-quote|contact|brochure|privacy|terms|cookies)(\/|$)/;
const STORAGE_KEY = "rsh-enquiry-popup";
const SESSION_KEY = "rsh-enquiry-popup-shown";
const ARM_AFTER_MS = 10_000;
const SCROLL_TRIGGER = 0.4;
const DWELL_MS = 25_000;
const DAY = 24 * 60 * 60 * 1000;

function snoozed(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return true;
    const until = Number(localStorage.getItem(STORAGE_KEY) ?? 0);
    return until > Date.now();
  } catch {
    // Storage blocked: fall back to once per page load, which the caller enforces.
    return false;
  }
}

function snooze(days: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now() + days * DAY));
  } catch {
    /* private window — the session flag below still limits it */
  }
}

export function EnquiryPopup() {
  const pathname = usePathname() ?? "/";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const shownRef = useRef(false);
  const [topic, setTopic] = useState("");
  // Opened by the visitor's own click, not by leaving: the heading must not say "Leaving so soon?".
  const [requested, setRequested] = useState(false);
  // The content is not rendered until the popup first opens, so the words
  // "Leaving so soon?" and a form are not repeated in the HTML of every page a
  // crawler reads.
  const [opened, setOpened] = useState(false);

  const open = useCallback((fromButton = false) => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // The button is the visitor's own choice, so it ignores the once-only rules.
    if (!fromButton && (shownRef.current || snoozed())) return;
    // The page's own heading is the best guess at what the visitor was after.
    // Headings read "Titanium Round Bars Supplier & Stockist in Mumbai, India";
    // the buyer's query is the part before the role.
    // Headings read "Titanium Round Bar Stockist in Mumbai", "Nickel Strip & Busbar
    // Manufacturer in Mumbai" or "Metal Powder for Additive Manufacturing — Titanium,
    // Inconel & More"; the query is the part before the role or the dash.
    const heading = document
      .querySelector("h1")
      ?.textContent?.replace(/\s+/g, " ")
      .replace(/\s+(Supplier|Stockist|Manufacturer)\b.*$/i, "")
      .replace(/(:|\s+[–-])\s+.*$/, "")
      .trim();
    setTopic(heading ? heading.slice(0, 120) : "");
    setRequested(fromButton);
    shownRef.current = true;
    setOpened(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
    dialog.showModal();
    if (fromButton) return;
    // Snoozed from the moment it opens rather than when it closes: a close event
    // is not guaranteed to fire (a tab left in the background, a crash), and a
    // popup that returns on every page after being dismissed once is worse than
    // one that was missed.
    snooze(3);
  }, []);

  useEffect(() => {
    if (SUPPRESSED.test(pathname) || snoozed()) return;
    let armed = false;
    const timer = window.setTimeout(() => {
      armed = true;
    }, ARM_AFTER_MS);
    const dwell = window.setTimeout(() => open(), DWELL_MS);

    const onMouseOut = (event: MouseEvent) => {
      if (armed && event.clientY <= 0 && !event.relatedTarget) open();
    };
    const onScroll = () => {
      if (!armed) return;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= SCROLL_TRIGGER) open();
    };

    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(dwell);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname, open]);

  const close = () => dialogRef.current?.close();
  const suppressed = SUPPRESSED.test(pathname);

  return (
    <>
      {!suppressed && (
        <button
          type="button"
          onClick={() => open(true)}
          className="fab-quote fixed bottom-4 right-4 z-30 min-h-12 rounded-full bg-cta-600 px-5 text-base font-semibold text-white shadow-lg transition-colors hover:bg-cta-700 print:hidden"
        >
          Request an Offer
        </button>
      )}
      <dialog
        ref={dialogRef}
        aria-labelledby="popup-title"
        onClose={() => snooze(3)}
        onClick={(event) => {
          // A click on the backdrop lands on the <dialog> itself, not on its content.
          if (event.target === dialogRef.current) close();
        }}
        className="m-auto w-[min(92vw,30rem)] rounded-xl border border-cta-200 bg-cta-50 p-0 text-ink shadow-2xl backdrop:bg-steel-900/60 max-sm:m-0 max-sm:mt-auto max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
      >
        {opened && (
          <div className="max-h-[88vh] overflow-y-auto p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="popup-title" className="text-2xl font-bold text-steel-900">
                  {requested ? "Request an Offer" : "Leaving so soon?"}
                </h2>
                <p className="mt-1 text-lg font-semibold text-brand-700">
                  {requested ? "Tell us what you need" : "Tell us what you were looking for"}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-mr-2 -mt-2 flex size-10 items-center justify-center rounded-md text-2xl text-muted hover:bg-surface-subtle"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            {FORMS_UNAVAILABLE ? (
              <ContactPanel productName={topic || undefined} className="mt-5" />
            ) : (
              <PopupForm topic={topic} onDone={() => snooze(30)} />
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

function PopupForm({ topic, onDone }: { topic: string; onDone: () => void }) {
  // The checkbox is not a column in the database, so it is folded into the
  // message the sales team reads.
  const action = async (previous: InquiryResult | null, formData: FormData) => {
    if (formData.get("whatsapp")) {
      const message = String(formData.get("message") ?? "").trim();
      formData.set("message", `${message}\n\nPlease contact on WhatsApp.`.trim());
    }
    return submitInquiry(previous, formData);
  };
  const [state, formAction] = useActionState<InquiryResult | null, FormData>(action, null);
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state);

  useEffect(() => {
    const field = formRef.current?.elements.namedItem("renderedAt");
    if (field instanceof HTMLInputElement) field.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (state?.ok) onDone();
  }, [state?.ok, onDone]);

  if (state?.ok) {
    return (
      <div role="status" className="mt-6 rounded-lg border border-success/30 bg-success/5 p-5">
        <p className="font-semibold text-steel-900">Thank you, we have your enquiry</p>
        <p className="mt-1 text-sm text-muted">
          Our sales team will contact you shortly. For anything urgent, call{" "}
          <a href={`tel:${SITE.phones[0].replace(/[^+\d]/g, "")}`} className="font-semibold text-brand-700 underline">
            {SITE.phones[0]}
          </a>
          .
        </p>
      </div>
    );
  }

  const errors = state?.fieldErrors ?? {};
  const kept = (name: string) => (state && !state.ok ? state.values?.[name] : undefined);

  return (
    <form ref={formRef} action={formAction} className="mt-5 space-y-4" noValidate>
      <input type="hidden" name="kind" value="quick_enquiry" />
      <input type="hidden" name="needsCompany" value="1" />
      <input type="hidden" name="fullName" value="Website visitor (popup)" />
      <input type="hidden" name="renderedAt" defaultValue="" />
      {topic && <input type="hidden" name="productName" value={topic} />}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label htmlFor="popup-message" className="text-sm font-semibold text-steel-700">
          Share your query for personalised assistance
        </label>
        <textarea
          id="popup-message"
          name="message"
          rows={3}
          key={topic}
          defaultValue={kept("message") ?? topic}
          placeholder="Grade, form, size, quantity"
          className="mt-1.5 w-full rounded-md border border-steel-300 bg-surface-subtle px-3 py-2 text-base"
        />
      </div>

      <Field name="company" label="Company name" autoComplete="organization" placeholder="Your company" kept={kept("company")} error={errors.company} />
      <Field name="email" label="Email address" type="email" autoComplete="email" placeholder="you@company.com" kept={kept("email")} error={errors.email} />

      <div>
        <Field name="phone" label="Your contact number" type="tel" autoComplete="tel" placeholder="+91 81234 56789" kept={kept("phone")} error={errors.phone} />
        <label className="mt-2 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="whatsapp" className="size-4" />
          I want to chat over WhatsApp
        </label>
        <p className="mt-2 text-xs italic text-muted">
          Rest assured, your details are secure with us.
        </p>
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
    </form>
  );
}

function Field({
  name, label, type = "text", autoComplete, placeholder, kept, error,
}: {
  name: string;
  label: string;
  type?: "text" | "email" | "tel";
  autoComplete: string;
  placeholder: string;
  kept?: string;
  error?: string;
}) {
  const id = `popup-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-steel-700">
        {label} <span aria-hidden="true" className="text-danger">*</span>
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        defaultValue={kept}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className="mt-1.5 min-h-11 w-full rounded-md border border-steel-300 bg-surface-subtle px-3 text-base aria-invalid:border-danger"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full rounded-md bg-cta-600 text-base font-semibold text-white transition-colors hover:bg-cta-700 disabled:opacity-60"
    >
      {pending ? "Sending…" : "Request an Offer"}
    </button>
  );
}
