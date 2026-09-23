/**
 * How bar surface finishes are specified.
 *
 * WHAT THIS IS: the standard finish designations the bar trade quotes against,
 * and what each one means about how the bar was produced. A buyer who asks for
 * "Grade 5 round bar, 40 mm" has not yet said whether they want it hot finished
 * or centreless ground, and the two are different products at different prices.
 *
 * WHAT THIS IS NOT: a stock list. Which finishes are available depends on the
 * grade, the diameter and the mill that produced the bar, so every rendering of
 * this table says the finish is confirmed on enquiry rather than implying we hold
 * all of them in every grade.
 *
 * The descriptions are general metallurgical practice, not claims about a
 * particular heat. Diameter tolerance is described in relative terms rather than
 * by tolerance class, because the class depends on the standard and the size
 * ordered — a number here would be wrong as often as it was right.
 *
 * [CONTENT REQUIRED] Which of these Ramani Steel House offers as standard, and
 * which are available to order, is not yet confirmed by the business. Until it is,
 * this stays a reference table and the page asks the buyer to tell us what they
 * need.
 */

export type BarFinish = {
  /** The code used on enquiries and mill certificates. */
  code: string;
  name: string;
  /** How the surface is produced. */
  route: string;
  /** What the buyer gets — surface character and relative dimensional accuracy. */
  character: string;
};

export const BAR_FINISHES: BarFinish[] = [
  {
    code: "HF",
    name: "Hot finished",
    route: "Hot rolled or forged, then straightened.",
    character:
      "Dark, scaled surface with the widest diameter tolerance. The usual choice where the bar will be machined all over.",
  },
  {
    code: "HRAP",
    name: "Hot rolled, annealed and pickled",
    route: "Hot finished, then annealed and pickled to remove mill scale.",
    character:
      "Clean matt grey surface with the scale chemically removed, so corrosion resistance is restored. Tolerance as hot finished.",
  },
  {
    code: "ST",
    name: "Smooth turned (peeled)",
    route: "Hot finished bar turned or peeled all over on a machine.",
    character:
      "Bright machined surface, decarburised and scaled layer removed, closer and more consistent diameter than hot finished.",
  },
  {
    code: "PR",
    name: "Peeled and reeled",
    route: "Peeled, then reeled (roller straightened and burnished).",
    character:
      "Peeled surface improved by reeling, with better straightness — specified where the bar feeds automatic machines.",
  },
  {
    code: "CD",
    name: "Cold drawn",
    route: "Drawn cold through a die.",
    character:
      "Bright surface, close diameter tolerance, and higher strength and hardness from the cold work. Common on smaller diameters.",
  },
  {
    code: "BD",
    name: "Bright drawn",
    route: "Cold drawn, sometimes with a further light draw or polish.",
    character:
      "The brightest of the drawn finishes. Used where the bar's surface is the finished surface.",
  },
  {
    code: "CG",
    name: "Centreless ground",
    route: "Turned or drawn, then ground between centreless wheels.",
    character:
      "The closest diameter tolerance and best roundness of the standard finishes. Specified for shafts, pins and anything running in a bearing or seal.",
  },
  {
    code: "PL",
    name: "Polished",
    route: "Ground, then polished.",
    character:
      "Lowest surface roughness, for sealing faces, hygienic service and visible parts.",
  },
];

/**
 * Whether a finish table belongs on this page.
 *
 * Only where bar is one of the forms the grade's standards cover — a plate-only
 * specification has no use for bar finishes.
 */
export function hasBarForm(forms: readonly string[]): boolean {
  return forms.some((form) => /\b(bar|rod|billet)\b/i.test(form));
}
