import {
  clip,
  oneLine,
  plain,
} from "../synthesize-definitions/synthesize-definitions.utilities";

import {
  COMMENT_FAILURE_REASONS,
  COMMENT_INSTRUCTIONS,
  commentaryEntrySchema,
  MAX_COMMENTARY_LENGTH,
  MAX_RATIONALE_LENGTH,
  PHONOTACTIC_ZERO,
  PRODUCTIVITY_SATURATION,
} from "./rank-candidates.constants";

import type {
  CandidatePart,
  ComposedCandidate,
  Phonotactics,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  commentaryReplySchema,
  rankOptionsSchema,
} from "./rank-candidates.constants";
import type {
  CheckedCommentary,
  RankComponents,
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
        `<candidate n="${index + 1}" form="${plain(candidate.form)}">\n${candidate.parts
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
  const named = Array.from({ length: size }, (): unknown => undefined);

  for (const entry of output.commentaries) {
    const index = numberOf(entry) - 1;

    if (index >= 0 && index < size && named[index] === undefined) {
      named[index] = entry;
    }
  }

  return named;
}

/** Scores and orders candidates by the weighted mean of the components, best first, ties by spelling then fewer parts; none is dropped. */
export function rankComposed(
  candidates: readonly ComposedCandidate[],
  options: z.output<typeof rankOptionsSchema>,
): RankedCandidate[] {
  const { weights } = options;
  const total = weights.semantic + weights.phonotactic + weights.productivity;
  const scored = candidates.map((candidate) => {
    const components: RankComponents = {
      phonotactic: phonotacticFit(
        candidate.phonotactics,
        options.neutralPhonotactics,
      ),
      phonotacticScored: candidate.phonotactics.score !== null,
      productivity: productivityFit(candidate.productivity),
      semantic: semanticFit(candidate.parts, options.affixShare),
    };

    return {
      candidate,
      components,
      score:
        (weights.semantic * components.semantic +
          weights.phonotactic * components.phonotactic +
          weights.productivity * components.productivity) /
        total,
    };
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

/** The ranked candidates to show: attested ones only when asked, every flag kept, ranks unchanged. */
export function selectCandidates(
  ranked: readonly RankedCandidate[],
  { includeAttested }: { readonly includeAttested: boolean },
): RankedCandidate[] {
  return ranked.filter(
    ({ candidate }) => includeAttested || !candidate.flags.attested,
  );
}

/** A candidate's entry as commentary, or the reason it has none: no usable reply, no entry, or one that fails its checks. */
export function settleCommentary(
  named: readonly unknown[] | undefined,
  candidate: number,
): CheckedCommentary {
  if (named === undefined) return { reason: COMMENT_FAILURE_REASONS.badReply };

  const entry = named[candidate];

  return entry === undefined
    ? { reason: COMMENT_FAILURE_REASONS.missing }
    : checkCommentary(entry);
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

/** The score as plausibility: 1 for probability 1 down to 0 at the scorer's floor, by log; the neutral value when unrated. */
function phonotacticFit(phonotactics: Phonotactics, neutral: number): number {
  return phonotactics.score === null
    ? neutral
    : unit(1 - Math.log(phonotactics.score) / Math.log(PHONOTACTIC_ZERO));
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

/** The fewest members as reach: log of one plus the members over the same at saturation, between 0 and 1. */
function productivityFit(members: number): number {
  return unit(Math.log1p(members) / Math.log1p(PRODUCTIVITY_SATURATION));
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
