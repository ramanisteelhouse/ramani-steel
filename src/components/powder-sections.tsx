import { DataTable, PageSection } from "@/components/spec-blocks";
import { Designation, SpecTable } from "@/components/ui";
import type { PowderSheet } from "@/lib/powder-datasheets";

/**
 * The datasheet tables for a metal powder: designations, chemical composition,
 * particle size distribution and powder properties.
 *
 * The figures are the company's own datasheet limits and typical or maximum
 * values (see powder-datasheets.ts), never a measurement of a lot. Each table
 * says so, and the Certificate of Analysis is named as where the lot's own
 * figures are reported.
 */
export function PowderSections({ name, sheet }: { name: string; sheet: PowderSheet }) {
  const { psd, composition, properties } = sheet;
  const hasApplication = psd.cuts.some((c) => c.application);
  const d = psd.basis === "Maximum" ? " max" : "";
  const unit = psd.unit;

  return (
    <>
      <PageSection id="designations" title={`${name} designations`}>
        <SpecTable
          rows={[
            ...sheet.identifiers.map(([label, value]) => ({
              label,
              value: /^(UNS|ASTM|EN|AMS|ISO|AISI|Type|CAS|Designation)/.test(label) ? (
                <Designation>{value}</Designation>
              ) : (
                value
              ),
            })),
            { label: "Datasheet", value: <Designation>{`${sheet.docId} · Rev 1`}</Designation> },
          ]}
        />
      </PageSection>

      <PageSection id="composition" title={`${name} chemical composition`}>
        <DataTable
          caption={`${name} chemical composition limits, weight percent, from datasheet ${sheet.docId}`}
          head={["Element", ...composition.columns]}
          rows={composition.rows}
          numeric
        />
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Datasheet limits, weight percent. Maximum unless a range, a minimum or
          &ldquo;Balance&rdquo; is shown.{composition.note ? ` ${composition.note}` : ""} The
          chemistry of the lot supplied is reported on its Certificate of Analysis.
        </p>
      </PageSection>

      <PageSection id="particle-size" title={`${name} particle size distribution`}>
        <DataTable
          caption={`${name} particle size cuts and D10, D50 and D90 in ${unit}, ${psd.basis.toLowerCase()} values`}
          minWidth="30rem"
          head={[
            ...(hasApplication ? ["Application"] : []),
            `Cut`,
            `D10${d} (${unit})`,
            `D50${d} (${unit})`,
            `D90${d} (${unit})`,
          ]}
          rows={psd.cuts.map((c) => [
            ...(hasApplication ? [c.application ?? "Any"] : []),
            c.cut,
            c.d10,
            c.d50,
            c.d90,
          ])}
          numeric
        />
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {psd.note} Tell us your machine and process and we will match the cut.
        </p>
      </PageSection>

      <PageSection id="powder-properties" title={`${name} properties`}>
        <DataTable
          caption={`${name} powder properties and test methods`}
          head={["Property", properties.valueHead, "Method"]}
          rows={properties.rows}
          numeric
        />
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Datasheet values. Data is provided for information and guidance; suitability for a
          specific application is not warranted.
        </p>
      </PageSection>
    </>
  );
}
