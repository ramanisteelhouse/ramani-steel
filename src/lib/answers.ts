import type { MaterialStandard } from "@/lib/material-standards";
import { SITE } from "@/lib/site";

/**
 * The one-paragraph answer a search engine or assistant can lift whole.
 *
 * Featured snippets, People Also Ask and AI answers all work the same way: they
 * take a short, self-contained passage that answers the question and cite the
 * page it came from. A page whose opening sentence is "we are a leading supplier
 * of quality metals" gives them nothing to lift, so it is never the one quoted.
 *
 * This writes the answer to "what is <grade>" in roughly fifty words, in the
 * order an engine expects: what it is, how it is designated, what it is made to,
 * how strong it is, and where to buy it. Every value comes from the same data the
 * tables below it are built from, so the summary cannot drift from the detail.
 *
 * Nothing is padded. A grade with no published mechanical minimums simply does
 * not get that sentence, because a summary that invents one is worse than a
 * shorter summary.
 */
export function gradeAnswer(input: {
  name: string;
  uns: string | null;
  standard: MaterialStandard | null;
  standards: readonly string[];
  forms: readonly string[];
  /** The grade's own description, used for its first clause only. */
  character?: string;
  /** Powder is sold by particle size with a Certificate of Analysis, not cut to size with a mill test certificate. */
  powder?: boolean;
  /** Made by the company (nickel strip), so it is not "supplied from stock with a mill certificate". */
  made?: boolean;
}): string {
  const { name, uns, standard, standards, forms, character, powder, made } = input;

  // What it is: the alloy type from the standards data reads as a definition
  // ("a duplex stainless steel"); failing that, the first clause of the grade's
  // own description, which is written the same way.
  const type = standard?.type
    ? typePhrase(standard.type, name)
    : character
      ? character.split(/[.,:—]/)[0].replace(/^the /i, "").toLowerCase()
      : null;

  const designations = [
    uns ? `UNS ${uns}` : null,
    standard?.werkstoff ? `Werkstoff ${standard.werkstoff}` : null,
  ].filter(Boolean);

  const sentences: string[] = [];

  sentences.push(
    type
      ? `${name} is ${article(type)} ${type}${designations.length ? `, ${designations.join(" / ")}` : ""}.`
      : `${name}${designations.length ? ` is designated ${designations.join(" / ")}` : ""}.`,
  );

  // Forms as a buyer names them: "sheet", not "sheet (2B finish)" — a finish of
  // a form already listed — and not "cold rolled", which is a route, not a form.
  const saleableForms = [
    ...new Set(
      forms
        .filter((form) => !/rolled/i.test(form))
        .map((form) => form.replace(/\s*\(.*\)$/, "")),
    ),
  ].slice(0, 3);

  const spec = standards[0] ?? standard?.specBasis ?? null;
  const formPart =
    saleableForms.length > 0 ? ` in ${listWords(saleableForms).toLowerCase()}` : "";
  if (spec) {
    sentences.push(`It is supplied to ${spec}${formPart}.`);
  } else if (formPart) {
    sentences.push(`It is supplied${formPart}.`);
  }

  if (standard?.mechanical) {
    const m = standard.mechanical;
    sentences.push(
      `The standard sets a minimum tensile strength of ${m.tensileMpa} MPa and a minimum yield strength of ${m.yieldMpa} MPa in the ${m.condition.toLowerCase()} condition.`,
    );
  }

  sentences.push(
    powder
      ? `${SITE.name} supplies it from ${SITE.address.city}, India, from stock and against order, in the particle size cut your process needs, with a batch Certificate of Analysis.`
      : made
        ? `${SITE.name} makes it in ${SITE.address.city}, India, to your cell layout or drawing, with a material test certificate on request.`
        : `${SITE.name} supplies it from ${SITE.address.city}, India, from stock and against order, cut to size, with the mill test certificate for the heat supplied.`,
  );

  return sentences.join(" ");
}

/**
 * The alloy type as a complete noun phrase.
 *
 * The standards data stores the type as a classification — "Duplex stainless",
 * "Commercially pure" — which reads correctly in a table column but not in a
 * sentence: "is a commercially pure" has no noun. The qualifier after a comma is
 * dropped too, because "an austenitic stainless steel, low carbon" is not how
 * anyone speaks, and this sentence exists to be read aloud.
 */
function typePhrase(type: string, name: string): string {
  const head = type.split(",")[0].trim().toLowerCase();
  if (head.endsWith("stainless")) return `${head} steel`;
  // Titanium's classification is just "commercially pure"; the metal it is pure
  // of is the first word of the grade name.
  if (head.endsWith("pure")) return `${head} ${name.split(/\s+/)[0].toLowerCase()}`;
  return head;
}

/** "a" or "an", by sound of the following word rather than by spelling rules. */
function article(word: string): string {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}

/** "sheet, plate and round bar" */
function listWords(words: readonly string[]): string {
  if (words.length <= 1) return words[0] ?? "";
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}
