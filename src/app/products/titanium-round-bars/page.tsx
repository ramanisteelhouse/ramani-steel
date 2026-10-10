import { TitaniumFormPage, titaniumFormMetadata } from "@/components/titanium-form-page";
import { TITANIUM_FORMS } from "@/lib/titanium-forms";

// A fixed route, not a case of /products/[category]: a static segment takes
// precedence over the dynamic one, so this page exists alongside the category
// pages without being looked up as one. The page itself is built from
// src/lib/titanium-forms.ts.
const form = TITANIUM_FORMS["titanium-round-bars"];

export const metadata = titaniumFormMetadata(form);

export default function Page() {
  return <TitaniumFormPage form={form} />;
}
