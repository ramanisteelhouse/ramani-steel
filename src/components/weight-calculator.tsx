"use client";

import { useEffect, useId, useState } from "react";

import { ButtonLink, cx } from "@/components/ui";
import {
  formatKg, pieceWeightKg, SHAPES, UNITS, type Shape, type ShapeKind, type Size, type Unit,
} from "@/lib/weight";

export type CalculatorGrade = { slug: string; name: string; label: string; density: number };
export type CalculatorMaterial = {
  key: string;
  label: string;
  shapes: Shape[];
  grades: CalculatorGrade[];
};

const INPUT =
  "min-h-11 w-full rounded-md border border-steel-300 bg-surface px-3 py-2.5 text-base text-ink disabled:bg-surface-subtle disabled:text-muted";
const LABEL = "text-sm font-semibold text-steel-800";

const FIELDS: Record<ShapeKind, { key: keyof Size; label: string }[]> = {
  flat: [
    { key: "thickness", label: "Thickness" },
    { key: "width", label: "Width" },
    { key: "length", label: "Length" },
  ],
  round: [
    { key: "diameter", label: "Diameter" },
    { key: "length", label: "Length" },
  ],
  tube: [
    { key: "diameter", label: "Outside diameter" },
    { key: "thickness", label: "Wall thickness" },
    { key: "length", label: "Length" },
  ],
};

export function WeightCalculator({ materials }: { materials: CalculatorMaterial[] }) {
  const id = useId();
  const [materialKey, setMaterialKey] = useState("");
  const [shapeKey, setShapeKey] = useState<Shape | "">("");
  const [gradeSlug, setGradeSlug] = useState("");
  const [unit, setUnit] = useState<Unit>("mm");
  const [size, setSize] = useState({ thickness: "", width: "", diameter: "", length: "" });
  const [pieces, setPieces] = useState("1");

  // A grade page links here as ?grade=<slug>. Read after mount, because the page
  // is built once and the static HTML cannot know the query.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("grade");
    const owner = materials.find((m) => m.grades.some((g) => g.slug === wanted));
    if (!wanted || !owner) return;
    const frame = requestAnimationFrame(() => {
      setMaterialKey(owner.key);
      setGradeSlug(wanted);
      setShapeKey(owner.shapes[0]);
    });
    return () => cancelAnimationFrame(frame);
  }, [materials]);

  const material = materials.find((m) => m.key === materialKey);
  const grade = material?.grades.find((g) => g.slug === gradeSlug);
  const shape = shapeKey ? SHAPES[shapeKey] : null;
  const fields = shape ? FIELDS[shape.kind] : [];

  // Keep the shape if the new material has it, and pick for the buyer where
  // there is only one thing to pick.
  const chooseMaterial = (key: string) => {
    const next = materials.find((m) => m.key === key);
    setMaterialKey(key);
    setGradeSlug(next?.grades.length === 1 ? next.grades[0].slug : "");
    setShapeKey((current) => {
      if (!next) return "";
      if (next.shapes.length === 1) return next.shapes[0];
      return next.shapes.find((s) => s === current) ?? "";
    });
  };

  const toMm = (value: string) => Number(value) * UNITS[unit].mm;
  const mm: Size = {
    thickness: toMm(size.thickness),
    width: toMm(size.width),
    diameter: toMm(size.diameter),
    length: toMm(size.length),
  };
  const count = Number(pieces);
  const each = grade && shape ? pieceWeightKg(shape.kind, grade.density, mm) : null;
  const total = each !== null && count > 0 ? each * count : null;
  const wallTooThick = shape?.kind === "tube" && mm.diameter > 0 && mm.thickness * 2 > mm.diameter;

  const offerHref =
    total === null || !grade || !shape
      ? "/request-quote"
      : `/request-quote?${new URLSearchParams({
          spec: `${grade.name}, ${shape.label.toLowerCase()}, ${fields
            .map((f) => `${f.label.toLowerCase()} ${size[f.key]} ${unit}`)
            .join(", ")}`,
          qty: `${pieces} ${count === 1 ? "piece" : "pieces"}, about ${formatKg(total)} kg`,
        })}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
          <h2 className="text-base font-semibold text-steel-900">1. Material and quantity</h2>
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-material`} className={LABEL}>Material</label>
              <select
                id={`${id}-material`}
                value={materialKey}
                onChange={(e) => chooseMaterial(e.target.value)}
                className={INPUT}
              >
                <option value="">Select material</option>
                {materials.map((m) => (
                  <option key={m.key} value={m.key}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-shape`} className={LABEL}>Shape</label>
              <select
                id={`${id}-shape`}
                value={shapeKey}
                disabled={!material}
                onChange={(e) => setShapeKey(e.target.value as Shape | "")}
                className={INPUT}
              >
                <option value="">Select shape</option>
                {material?.shapes.map((s) => (
                  <option key={s} value={s}>{SHAPES[s].label}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-grade`} className={LABEL}>Grade or alloy</label>
              <select
                id={`${id}-grade`}
                value={gradeSlug}
                disabled={!material}
                onChange={(e) => setGradeSlug(e.target.value)}
                className={INPUT}
              >
                <option value="">Select grade</option>
                {material?.grades.map((g) => (
                  <option key={g.slug} value={g.slug}>{g.label}</option>
                ))}
              </select>
              {grade && <p className="text-xs text-muted">Density used: {grade.density} g/cm³</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-pieces`} className={LABEL}>Number of pieces</label>
              <input
                id={`${id}-pieces`}
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                value={pieces}
                onChange={(e) => setPieces(e.target.value)}
                className={INPUT}
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
          <h2 className="text-base font-semibold text-steel-900">2. Size</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 sm:items-start">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-unit`} className={LABEL}>Unit of measure</label>
                <select
                  id={`${id}-unit`}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as Unit)}
                  className={INPUT}
                >
                  {Object.entries(UNITS).map(([key, u]) => (
                    <option key={key} value={key}>{u.label}</option>
                  ))}
                </select>
              </div>
              {fields.map((field) => (
                <div key={field.key} className="flex flex-col gap-1.5">
                  <label htmlFor={`${id}-${field.key}`} className={LABEL}>
                    {field.label} ({unit})
                  </label>
                  <input
                    id={`${id}-${field.key}`}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={size[field.key]}
                    onChange={(e) => setSize({ ...size, [field.key]: e.target.value })}
                    className={INPUT}
                  />
                </div>
              ))}
              {!shape && <p className="text-sm text-muted">Select a shape to enter its size.</p>}
            </div>
            <ShapeDrawing kind={shape?.kind ?? "flat"} />
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface-subtle p-5 md:flex md:items-center md:justify-between md:gap-8 md:p-6">
        <div role="status">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted">Total weight</p>
          <p
            className={cx(
              "mt-1 font-bold tracking-tight text-steel-900",
              total === null ? "text-xl" : "text-4xl",
            )}
          >
            {wallTooThick
              ? "Wall thickness is more than half the diameter"
              : total === null
                ? "Select material, shape and grade, then enter the size"
                : `${formatKg(total)} kg (${formatKg(total * 2.20462)} lb)`}
          </p>
          {each !== null && shape && grade && (
            <p className="mt-2 text-sm text-muted">
              {formatKg(each)} kg per piece.{" "}
              {shape.kind === "flat"
                ? `${formatKg(grade.density * mm.thickness)} kg per m² at this thickness.`
                : `${formatKg(each / (mm.length / 1000))} kg per metre at this size.`}
            </p>
          )}
        </div>
        <div className="mt-5 shrink-0 md:mt-0 md:max-w-xs">
          <ButtonLink href={offerHref} rel="nofollow" className="w-full">
            {total === null ? "Request an Offer" : "Request an Offer for this size"}
          </ButtonLink>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Theoretical weight from nominal density. Actual pieces vary with dimensional tolerance.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Line drawing showing which dimension is which. */
function ShapeDrawing({ kind }: { kind: ShapeKind }) {
  const title = {
    flat: "Flat piece showing thickness T, width W and length L",
    round: "Round piece showing diameter D and length L",
    tube: "Tube showing outside diameter D, wall thickness T and length L",
  }[kind];

  return (
    <svg viewBox="0 0 230 140" role="img" aria-label={title} className="mx-auto w-full max-w-xs text-steel-700">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        {kind === "flat" ? (
          <>
            <path d="M35 85 85 40H205L155 85ZM155 85 205 40V60L155 105Z" />
            <path d="M35 85H155V105H35Z" fill="currentColor" fillOpacity="0.18" />
            <path d="M35 122H155M35 116v12M155 116v12" />
            <path d="M22 85v20M17 85h10M17 105h10" />
            <path d="M28 70 68 34M24 66l8 8M64 30l8 8" />
          </>
        ) : (
          <>
            <path d="M55 35H190M55 99H190M190 35a16 32 0 0 1 0 64" />
            <ellipse cx="55" cy="67" rx="16" ry="32" fill="currentColor" fillOpacity="0.18" />
            {kind === "tube" && (
              <>
                <ellipse cx="55" cy="67" rx="9" ry="21" className="fill-surface" />
                <path d="M55 40 80 18" />
              </>
            )}
            <path d="M24 35v64M19 35h10M19 99h10" />
            <path d="M55 122H190M55 116v12M190 116v12" />
          </>
        )}
      </g>
      <g fill="currentColor" fontSize="14" fontWeight="600" textAnchor="middle">
        {kind === "flat" ? (
          <>
            <text x="95" y="138">W</text>
            <text x="9" y="100">T</text>
            <text x="37" y="45">L</text>
          </>
        ) : (
          <>
            <text x="122" y="138">L</text>
            <text x="10" y="72">D</text>
            {kind === "tube" && <text x="88" y="18">T</text>}
          </>
        )}
      </g>
    </svg>
  );
}
