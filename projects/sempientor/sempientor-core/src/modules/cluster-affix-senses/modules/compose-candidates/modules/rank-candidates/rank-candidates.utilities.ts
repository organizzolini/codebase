import {
  clip,
  oneLine,
  placeEntries,
  plain,
  settleEntry,
} from "../synthesize-definitions/synthesize-definitions.utilities";

import {
  COMMENT_FAILURE_REASONS,
  COMMENT_INSTRUCTIONS,
  commentaryEntrySchema,
  MAX_COMMENTARY_LENGTH,
  MAX_RATIONALE_LENGTH,
} from "./rank-candidates.constants";

import type {
  CandidatePart,
  ComposedCandidate,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  commentaryReplySchema,
  rankOptionsSchema,
} from "./rank-candidates.constants";
import type {
  CheckedCommentary,
  RankedCandidate,
} from "./rank-candidates.types";
import type { z } from "zod";

// 🌎 Public Functions

/** One entry of a reply as commentary within the caps, or the reason it is not. */
export function checkCommentary(entry: unknown): CheckedCommentary {
  const parsed = commentaryEntrySchema.safeParse(entry);

  if (!parsed.success) return { reason: COMMENT_FAILURE_REASONS.invalid };

  const rationale = oneLine(parsed.data.rationale);
  const commentary = oneLine(parsed.data.commentary);
  const reason = problem(rationale, commentary);

  return reason === undefined
    ? { commentary: { commentary, rationale } }
    : { reason };
}

/** The prompt: the instructions, the description, then each candidate in its own numbered tag. */
export function commentaryPrompt(
  description: string,
  ranked: readonly RankedCandidate[],
): string {
  return [
    COMMENT_INSTRUCTIONS,
    `<description>${plain(description)}</description>`,
    ...ranked.map(
      ({ candidate }, index) =>
        `<candidate n="${index + 1}" form="${plain(candidate.form)}" attested="${String(candidate.flags.attested)}">\n${candidate.parts
          .map((part) => describePart(part))
          .join("\n")}\n</candidate>`,
    ),
  ].join("\n\n");
}

/** Each candidate's first entry in the reply, by index; one it does not name stays undefined. */
export function interpretCommentary(
  output: z.output<typeof commentaryReplySchema>,
  size: number,
): unknown[] {
  return placeEntries(output.commentaries, size, numberOf);
}

/** Orders candidates by how well their parts fit the description, best first, ties by spelling then fewer parts; none is dropped. */
export function rankComposed(
  candidates: readonly ComposedCandidate[],
  options: z.output<typeof rankOptionsSchema>,
): RankedCandidate[] {
  const scored = candidates.map((candidate) => {
    const semantic = semanticFit(candidate.parts, options.affixShare);

    return { candidate, components: { semantic }, score: semantic };
  });

  return scored
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        compareText(a.candidate.form, b.candidate.form) ||
        a.candidate.parts.length - b.candidate.parts.length,
    )
    .map((item, index) => ({ ...item, rank: index + 1 }));
}

/** A candidate's entry as commentary, or the reason it has none: no usable reply, no entry, or one that fails its checks. */
export function settleCommentary(
  named: readonly unknown[] | undefined,
  candidate: number,
): CheckedCommentary {
  return settleEntry(named, candidate, {
    check: checkCommentary,
    reasons: COMMENT_FAILURE_REASONS,
  });
}

// 🔏 Private Functions

/** Byte order of two spellings, which for the lowercase letters of a form is code unit order. */
function compareText(a: string, b: string): number {
  if (a === b) return 0;

  return a < b ? -1 : 1;
}

/** A part as a tag: its place, kind, form and how it fit, with the matched sense and the applied definition. */
function describePart(part: CandidatePart): string {
  const lines = [`- matched sense: ${clip(plain(part.gloss))}`];

  if (part.definition !== null) {
    lines.push(`- applied as: ${clip(plain(part.definition))}`);
  }

  return `<part n="${part.position + 1}" kind="${plain(part.kind)}" form="${plain(part.form)}" similarity="${part.similarity.toFixed(2)}">\n${lines.join("\n")}\n</part>`;
}

/** The mean of the values, 0 for none. */
function mean(values: readonly number[]): number {
  return values.length === 0
    ? 0
    : values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** The number an entry names, or 0 when it names none. */
function numberOf(entry: unknown): number {
  const parsed = commentaryEntrySchema
    .pick({ candidate: true })
    .safeParse(entry);

  return parsed.success ? parsed.data.candidate : 0;
}

/** Why the fields cannot be kept, or undefined when each is written, within its cap and free of angle brackets. */
function problem(rationale: string, commentary: string): string | undefined {
  if (/[<>]/u.test(rationale) || /[<>]/u.test(commentary))
    return COMMENT_FAILURE_REASONS.markup;

  if (rationale === "" || commentary === "")
    return COMMENT_FAILURE_REASONS.empty;

  return rationale.length > MAX_RATIONALE_LENGTH ||
    commentary.length > MAX_COMMENTARY_LENGTH
    ? COMMENT_FAILURE_REASONS.tooLong
    : undefined;
}

/** The parts' similarities as one: roots and affixes averaged apart, the affixes weighed by their share, whichever is present alone otherwise. */
function semanticFit(
  parts: readonly CandidatePart[],
  affixShare: number,
): number {
  const roots = parts.filter(({ kind }) => kind === "root");
  const affixes = parts.filter(({ kind }) => kind !== "root");
  const rootMean = mean(roots.map(({ similarity }) => similarity));
  const affixMean = mean(affixes.map(({ similarity }) => similarity));

  if (affixes.length === 0) return unit(rootMean);

  if (roots.length === 0) return unit(affixMean);

  return unit((1 - affixShare) * rootMean + affixShare * affixMean);
}

/** The value held to between 0 and 1; not a number counts as 0. */
function unit(value: number): number {
  return Number.isNaN(value) ? 0 : Math.min(1, Math.max(0, value));
}
