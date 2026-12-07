"use server";

import { headers } from "next/headers";
import { randomUUID } from "node:crypto";
import { requireAdminClient } from "@/lib/supabase";
import { sendSalesNotification } from "@/lib/email";
import {
  inquirySchema,
  isFreeEmailDomain,
  MIN_FILL_SECONDS,
  submittedValues,
  type InquiryResult,
} from "@/lib/validation";
import { companyEmailErrors } from "@/lib/inquiry-result";

/**
 * Enquiry submission.
 *
 * The only write path on the public site. Everything here runs on the server:
 * validation, spam checks, attribution capture and the database write. The browser
 * supplies the declared form fields and nothing else — source path, referrer, user
 * agent and IP are read from request headers, so a bot cannot forge its attribution.
 */

const SUCCESS_MESSAGE =
  "Thank you. Your enquiry has been received and our sales team will contact you shortly.";

const GENERIC_FAILURE =
  "We could not submit your enquiry just now. Please try again, or call us on +91 22 6636 2224.";

/** In-memory rate limit. */
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const attempts = new Map<string, number[]>();

/**
 * Per-instance and resets on redeploy, which is fine for a first line of defence
 * alongside the honeypot and timing checks. If real abuse appears, move this to a
 * shared store or add Turnstile rather than tightening the threshold here.
 */
function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  recent.push(now);
  attempts.set(key, recent);

  if (attempts.size > 5000) attempts.clear(); // crude bound on memory growth
  return recent.length > RATE_LIMIT_MAX;
}

function clientIp(h: Headers): string {
  const forwarded = h.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function str(value: FormDataEntryValue | null): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function submitInquiry(
  _prev: InquiryResult | null,
  formData: FormData,
): Promise<InquiryResult> {
  const parsed = inquirySchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors,
      values: submittedValues(formData),
    };
  }

  const data = parsed.data;

  const missing = companyEmailErrors(formData, data.company ?? "", data.email ?? "");
  if (Object.keys(missing).length > 0) {
    return {
      ok: false,
      message: "Please check the highlighted fields.",
      fieldErrors: missing,
      values: submittedValues(formData),
    };
  }

  // Honeypot: a real user never sees this field, so any value means a bot. Answer
  // as though it succeeded rather than revealing that the check exists.
  if (data.website) return { ok: true, message: SUCCESS_MESSAGE };

  // Timing: a genuine person cannot complete this form in under a few seconds.
  if (data.renderedAt && (Date.now() - data.renderedAt) / 1000 < MIN_FILL_SECONDS) {
    return { ok: true, message: SUCCESS_MESSAGE };
  }

  const h = await headers();
  if (isRateLimited(clientIp(h))) {
    return {
      ok: false,
      message:
        "You have sent several enquiries in a short time. Please wait a few minutes, or call us on +91 22 6636 2224.",
    };
  }

  // Attribution read from the request, never trusted from the client.
  const referer = h.get("referer") ?? undefined;
  const sourcePath = (() => {
    if (!referer) return undefined;
    try {
      return new URL(referer).pathname;
    } catch {
      return undefined;
    }
  })();

  const utm = {
    utm_source: str(formData.get("utm_source")),
    utm_medium: str(formData.get("utm_medium")),
    utm_campaign: str(formData.get("utm_campaign")),
    utm_term: str(formData.get("utm_term")),
    utm_content: str(formData.get("utm_content")),
  };

  /**
   * The quick CTA sends no message, so build one from the product context. A lead
   * that reaches the sales team with an empty subject line is a lead they have to
   * guess at, and the details are already here.
   */
  const message =
    data.message ||
    [
      data.productName
        ? `Enquiry about ${data.productName}.`
        : "General enquiry from the website.",
      data.quantity ? `Quantity: ${data.quantity}.` : null,
      data.specification ? `Specification: ${data.specification}.` : null,
      "Sent via the quick enquiry form. No message was entered.",
    ]
      .filter(Boolean)
      .join(" ");

  const record = {
    kind: data.kind,
    full_name: data.fullName,
    company: data.company || null,
    email: data.email || null,
    phone: data.phone,
    country: data.country || null,
    product_name_text: data.productName || null,
    quantity: data.quantity || null,
    specification: data.specification || null,
    application_text: data.application || null,
    message,
    source_path: sourcePath ?? null,
    referrer: referer ?? null,
    ...utm,
    user_agent: h.get("user-agent") ?? null,
    visitor_id: str(formData.get("visitor_id")) ?? null,
  };

  try {
    const db = requireAdminClient();

    const { data: inserted, error } = await db
      .from("inquiries")
      .insert(record)
      .select("id")
      .single();

    if (error) throw error;

    // Queue for CRM before emailing: if the email fails the lead is still queued,
    // and the outbox is what eventually guarantees delivery.
    const { error: syncError } = await db.from("crm_lead_sync").insert({
      external_id: randomUUID(),
      source: "website_inquiry",
      source_id: inserted.id,
      payload: record,
    });
    if (syncError) console.error("[inquiry] CRM queue failed", syncError);

    // Best effort. The lead is already saved, so a mail failure must not surface
    // to the buyer as a failed enquiry.
    try {
      await sendSalesNotification({
        kind: data.kind,
        fullName: data.fullName,
        company: data.company || undefined,
        email: data.email || "",
        phone: data.phone,
        country: data.country || undefined,
        productName: data.productName || undefined,
        quantity: data.quantity || undefined,
        specification: data.specification || undefined,
        application: data.application || undefined,
        message,
        sourcePath,
        referrer: referer,
        utm,
        flaggedFreeEmail: data.email ? isFreeEmailDomain(data.email) : false,
      });
    } catch (mailError) {
      console.error("[inquiry] Notification email failed", mailError);
    }

    return { ok: true, message: SUCCESS_MESSAGE };
  } catch (error) {
    // Never surface a database or provider error to a buyer.
    console.error("[inquiry] Submission failed", error);
    return { ok: false, message: GENERIC_FAILURE };
  }
}
