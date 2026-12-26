import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { CtaBand } from "@/components/cta-band";
import { JsonLd } from "@/components/json-ld";
import { DataTable } from "@/components/spec-blocks";
import { Section, SectionHeading } from "@/components/ui";
import { WeightCalculator, type CalculatorMaterial } from "@/components/weight-calculator";
import { getProducts } from "@/lib/data";
import { materialStandard } from "@/lib/material-standards";
import { breadcrumbSchema, buildMetadata, faqSchema, jsonLdGraph } from "@/lib/seo";
import { FAMILY_SALE_FORMS } from "@/lib/site";
import { EXTRA_DENSITY, formatKg, pieceWeightKg, type Shape } from "@/lib/weight";

const PATH = "/weight-calculator";

const TRAIL = [
  { name: "Home", path: "/" },
  { name: "Weight calculator", path: PATH },
];

export const metadata: Metadata = buildMetadata({
  title: "Metal Weight Calculator: Sheet, Plate, Bar & Pipe in kg",
  description:
    "Weight of nickel alloy, stainless steel and titanium sheet, plate, bar, pipe and wire in kg. Pick the material, grade, size and unit.",
  path: PATH,
});

const FAQS = [
  {
    question: "What is the formula for the weight of a plate or sheet?",
    answer:
      "Weight in kg = length × width × thickness × density ÷ 1,000,000, with the dimensions in mm and the density in g/cm³.",
  },
  {
    question: "What is the formula for the weight of a round bar?",
    answer:
      "Weight in kg = 0.7854 × diameter × diameter × length × density ÷ 1,000,000, with the dimensions in mm and the density in g/cm³.",
  },
  {
    question: "What is the formula for the weight of a pipe or tube?",
    answer:
      "Weight in kg = 3.1416 × (outside diameter − wall thickness) × wall thickness × length × density ÷ 1,000,000, with the dimensions in mm and the density in g/cm³.",
  },
  {
    question: "Why does the actual weight differ from the calculated weight?",
    answer:
      "The calculation uses the nominal size and nominal density. Mill thickness and diameter tolerances change the real weight, so treat the figure as an estimate for freight and costing.",
  },
];

/** The forms in the company brochure. Titanium is narrower: see FAMILY_SALE_FORMS. */
const MILL_SHAPES: Shape[] = ["sheet", "plate", "coil", "round-bar", "flat-bar", "tube", "wire"];

/** Category slug and the name the material list shows for it, in menu order. */
const FAMILIES: [string, string][] = [
  ["pure-nickel", "Nickel (pure)"],
  ["inconel", "Inconel"],
  ["incoloy", "Incoloy"],
  ["monel", "Monel"],
  ["hastelloy", "Hastelloy"],
  ["nimonic", "Nimonic"],
  ["titanium", "Titanium"],
  ["stainless-steel", "Stainless Steel"],
  ["duplex-super-duplex", "Duplex, Super Duplex and PH"],
  ["6mo-stainless", "6Mo Stainless Steel"],
  ["special-stainless", "Special Stainless Steel"],
];

/** Busbar stock is listed by base metal; the sandwich type is a composite, so it has no one density. */
const BUSBAR_MATERIALS: CalculatorMaterial[] = [
  {
    key: "copper",
    label: "Copper",
    shapes: ["busbar"],
    grades: [
      { slug: "copper-busbar", name: "Copper busbar", label: "Copper", density: 8.9 },
      { slug: "nickel-plated-copper-busbar", name: "Nickel plated copper busbar", label: "Nickel plated copper", density: 8.9 },
    ],
  },
  {
    key: "aluminium",
    label: "Aluminium",
    shapes: ["busbar"],
    grades: [{ slug: "aluminium-busbar", name: "Aluminium busbar", label: "Aluminium", density: 2.7 }],
  },
  {
    key: "nickel-plated-steel",
    label: "Nickel plated steel",
    shapes: ["busbar"],
    grades: [{ slug: "nickel-plated-steel-busbar", name: "Nickel plated steel busbar", label: "Nickel plated steel", density: 7.85 }],
  },
];

export default async function WeightCalculatorPage() {
  const products = await getProducts();

  // A grade page's own density wins, so the calculator and its weight chart agree.
  const materials: CalculatorMaterial[] = [
    ...FAMILIES.map(([slug, label]) => ({
      key: slug,
      label,
      shapes: FAMILY_SALE_FORMS[slug] ? (["sheet", "plate", "round-bar"] as Shape[]) : MILL_SHAPES,
      grades: products
        .filter((p) => p.categorySlug === slug)
        .flatMap((p) => {
          const density = materialStandard(p.slug)?.densityGcm3 ?? EXTRA_DENSITY[p.slug];
          return density
            ? [{ slug: p.slug, name: p.name, label: p.name.replace(/^(Titanium|Stainless Steel) /, ""), density }]
            : [];
        }),
    })),
    ...BUSBAR_MATERIALS,
  ].filter((m) => m.grades.length > 0);
  const grades = materials.flatMap((m) => m.grades);

  // Worked examples are computed, not typed, so they always match the calculator.
  const example = (
    slug: string,
    shape: "flat" | "round",
    size: { thickness?: number; width?: number; diameter?: number; length: number },
  ) => {
    const grade = grades.find((g) => g.slug === slug);
    if (!grade) return null;
    const kg = pieceWeightKg(shape, grade.density, { thickness: 0, width: 0, diameter: 0, ...size });
    const text =
      shape === "flat"
        ? `${size.thickness} × ${size.width} × ${size.length} mm`
        : `${size.diameter} mm diameter × ${size.length} mm`;
    return [`${grade.name} ${shape === "flat" ? "plate" : "round bar"}, ${text}`, `${grade.density}`, `${formatKg(kg ?? 0)} kg`];
  };
  const examples = [
    example("nickel-200", "flat", { thickness: 6, width: 1500, length: 6000 }),
    example("titanium-grade-2", "flat", { thickness: 1, width: 1000, length: 2000 }),
    example("stainless-steel-316l", "round", { diameter: 50, length: 3000 }),
  ].filter((row): row is string[] => row !== null);

  return (
    <>
      <JsonLd json={jsonLdGraph(breadcrumbSchema(TRAIL), faqSchema(FAQS))} />
      <Breadcrumbs trail={TRAIL} />

      <Section>
        <SectionHeading
          as="h1"
          eyebrow="Tools"
          title="Metal Weight Calculator"
          description="Weight of sheet, plate, coil, bar, pipe and wire in nickel alloys, stainless steel, titanium and duplex grades. Pick the material, shape and grade, then enter the size."
        />
        <div className="mt-8">
          <WeightCalculator materials={materials} />
        </div>
      </Section>

      <Section tone="subtle">
        <h2 className="text-2xl font-bold text-steel-900">Weight formulas</h2>
        <p className="mt-2 max-w-3xl text-muted">
          Weight is volume × density. With length (L), width (W), thickness (T) and diameter (D) in
          mm and density in g/cm³, dividing by 1,000,000 gives kg.
        </p>
        <div className="mt-6">
          <DataTable
            caption="Volume and weight formulas by shape"
            head={["Shape", "Volume (mm³)", "Weight (kg)"]}
            rows={[
              ["Sheet, plate, coil or flat bar", "L × W × T", "L × W × T × density ÷ 1,000,000"],
              ["Round bar or wire", "0.7854 × D × D × L", "0.7854 × D × D × L × density ÷ 1,000,000"],
              ["Pipe or tube", "3.1416 × (D − T) × T × L", "3.1416 × (D − T) × T × L × density ÷ 1,000,000"],
            ]}
          />
        </div>
        <h2 className="mt-10 text-2xl font-bold text-steel-900">Worked examples</h2>
        <div className="mt-6">
          <DataTable
            caption="Worked weight examples"
            head={["Piece", "Density (g/cm³)", "Weight"]}
            rows={examples}
          />
        </div>
      </Section>

      <Section>
        <h2 className="text-2xl font-bold text-steel-900">Density by grade</h2>
        <p className="mt-2 mb-6 max-w-3xl text-muted">
          The nominal densities the calculator uses, in g/cm³.
        </p>
        <DataTable
          caption="Nominal density by material and grade"
          head={["Material", "Grades and density (g/cm³)"]}
          rows={materials.map((m) => [
            m.label,
            m.grades.map((g) => `${g.label}: ${g.density}`).join(" · "),
          ])}
        />
      </Section>

      <Section tone="subtle">
        <h2 className="text-2xl font-bold text-steel-900">Common questions</h2>
        <dl className="mt-6 max-w-3xl">
          {FAQS.map((faq) => (
            <div key={faq.question} className="border-b border-line py-5 first:border-t">
              <dt className="font-semibold text-steel-900">{faq.question}</dt>
              <dd className="mt-2 leading-relaxed text-muted">{faq.answer}</dd>
            </div>
          ))}
        </dl>
        <CtaBand heading="Need the material, not just the weight?" href="/request-quote">
          Send the grade, form, size and quantity and we will confirm what we can supply.
        </CtaBand>
      </Section>
    </>
  );
}
