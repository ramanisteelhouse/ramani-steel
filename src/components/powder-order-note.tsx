import { POWDER_BROCHURE, POWDER_MOQ } from "@/lib/powder-buyers";

/** Minimum order quantity and the brochure, wherever powder is sold. */
export function PowderOrderNote({ className }: { className?: string }) {
  return (
    <div className={className}>
      <p className="text-steel-800">
        Minimum order quantity: <strong>{POWDER_MOQ}</strong>
      </p>
      <p className="mt-1">
        <a
          href={POWDER_BROCHURE.href}
          target="_blank"
          rel="noopener"
          data-analytics="brochure_download"
          className="inline-block py-1.5 font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-900"
        >
          {POWDER_BROCHURE.label}
        </a>
      </p>
    </div>
  );
}
