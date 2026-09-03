import "server-only";
import { SITE } from "@/lib/site";

/**
 * Transactional email.
 *
 * Provider-agnostic on purpose: the rest of the app calls `sendSalesNotification`
 * and never knows which service is behind it. Swapping Resend for SES or Postmark
 * means editing `deliver` only.
 *
 * Sending is best-effort. A failed notification must never fail the enquiry — the
 * lead is already committed to the database by the time this runs, and losing the
 * email is recoverable while losing the lead is not.
 */

type Mail = {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
};

function recipients(): string[] {
  return (process.env.SALES_NOTIFICATION_RECIPIENTS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function deliver(mail: Mail): Promise<void> {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM_ADDRESS;

  if (!apiKey || !from) {
    // Expected before the provider is configured. Log rather than throw so local
    // development and preview deploys still accept enquiries.
    console.warn("[email] Not configured; skipping notification.", {
      subject: mail.subject,
    });
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${SITE.name} <${from}>`,
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
      ...(mail.replyTo && { reply_to: mail.replyTo }),
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Email provider returned ${response.status}: ${await response.text()}`,
    );
  }
}

export type SalesNotification = {
  kind: string;
  fullName: string;
  company?: string;
  email: string;
  phone: string;
  country?: string;
  productName?: string;
  quantity?: string;
  specification?: string;
  application?: string;
  message: string;
  sourcePath?: string;
  referrer?: string;
  utm?: Record<string, string | undefined>;
  flaggedFreeEmail: boolean;
};

export async function sendSalesNotification(
  lead: SalesNotification,
): Promise<void> {
  const to = recipients();
  if (to.length === 0) {
    console.warn("[email] SALES_NOTIFICATION_RECIPIENTS is empty; skipping.");
    return;
  }

  const line = (label: string, value?: string) =>
    value ? `${label}: ${value}` : null;

  const utmPairs = Object.entries(lead.utm ?? {})
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `  ${k}: ${v}`);

  const body = [
    `New ${lead.kind.replace(/_/g, " ")} enquiry from ramanisteel.com`,
    "",
    line("Name", lead.fullName),
    line("Company", lead.company),
    line("Email", lead.email),
    line("Phone", lead.phone),
    line("Country", lead.country),
    "",
    line("Product", lead.productName),
    line("Quantity", lead.quantity),
    line("Specification", lead.specification),
    line("Application", lead.application),
    "",
    "Message:",
    lead.message,
    "",
    "---",
    line("Source page", lead.sourcePath),
    line("Referrer", lead.referrer),
    utmPairs.length > 0 ? `Campaign:\n${utmPairs.join("\n")}` : null,
    lead.flaggedFreeEmail
      ? "Note: submitted from a free email domain (not a rejection, just context)."
      : null,
  ]
    .filter((l) => l !== null)
    .join("\n");

  await deliver({
    to,
    subject: `Enquiry: ${lead.productName ?? "General"} — ${lead.fullName}${
      lead.company ? ` (${lead.company})` : ""
    }`,
    text: body,
    // Only set a reply-to when the buyer actually gave an email; the quick CTA
    // asks for a phone number only.
    ...(lead.email ? { replyTo: lead.email } : {}),
  });
}
