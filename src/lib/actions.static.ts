/**
 * Stand-in for the enquiry server action in the static export.
 *
 * next.config.ts aliases "@/lib/actions" to this module when
 * NEXT_PUBLIC_STATIC_EXPORT=1, so the real actions file — which carries "use
 * server" — never enters the bundle. A static export cannot compile a server
 * action at all, so excluding the module is the only way the export builds.
 *
 * Nothing calls this: the form components render a contact panel instead of a
 * form in that build. It exists so the import type-checks, and it fails loudly
 * rather than silently pretending a lead was captured.
 */
import type { InquiryResult } from "@/lib/validation";

export async function submitInquiry(
  _previous: InquiryResult | null,
  _formData: FormData,
): Promise<InquiryResult> {
  return {
    ok: false,
    message:
      "This is a static preview and cannot receive enquiries. Please call or email us.",
  };
}
