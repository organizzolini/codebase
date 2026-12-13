import { AFFIX_PARTS_OF_SPEECH } from "../../../../../../cluster-affix-senses.constants";

import {
  JUDGE_INSTRUCTIONS,
  MORPHEME_LABELS,
  READING_JUDGE_INSTRUCTIONS,
} from "./block-meaning.constants";

import type {
  judgmentsSchema,
  readingJudgmentsSchema,
} from "./block-meaning.constants";
import type {
  AppliedJudgments,
  BlockedCandidate,
  CandidateDescription,
  Neighbor,
  NeighboredCandidate,
  PartRow,
  PendingReading,
  RatedReading,
  VerdictToRecord,
} from "./block-meaning.types";
import type { z } from "zod";

// 🌎 Public Functions

/** Fails the candidates the judge named senses for and passes the rest it answered; omitted or garbled ones are left out. */
export function applyJudgments(
  group: readonly NeighboredCandidate[],
  output: z.output<typeof judgmentsSchema>,
): AppliedJudgments {
  const judged = interpretJudgments(
    output,
    group.map(({ neighbors }) => neighbors),
  );
  const blocked: BlockedCandidate[] = [];
  const judgments: VerdictToRecord[] = [];

  for (const [index, candidate] of group.entries()) {
    const senseIds = judged[index];

    if (senseIds !== undefined) {
      judgments.push({
        candidateId: candidate.candidateId,
        input: `${JUDGE_INSTRUCTIONS}\n\n${judgedInput(candidate)}`,
        verdict: senseIds.length > 0 ? "failed" : "passed",
      });

      if (senseIds.length > 0) {
        blocked.push({
          candidateId: candidate.candidateId,
          form: candidate.form,
          senseIds,
        });
      }
    }
  }

  return { blocked, judgments, unjudged: group.length - judgments.length };
}

/** The ratings the reply gave, by reading; one missing, repeated or outside the group is left out. */
export function applyReadingJudgments(
  group: readonly PendingReading[],
  output: z.output<typeof readingJudgmentsSchema>,
): RatedReading[] {
  const rated = new Map<string, RatedReading>();

  for (const { rating, reading, verdict } of output.judgments) {
    const found = group[reading - 1];

    if (found !== undefined && !rated.has(found.id)) {
      rated.set(found.id, { id: found.id, rating, verdict });
    }
  }

  return [...rated.values()];
}

/** Splits a list into slices of at most `size`, in order. */
export function chunk<Item>(items: readonly Item[], size: number): Item[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

/** A candidate's parts in word order, each an affix with its definition or a root with its glosses. */
export function describeParts(parts: readonly PartRow[]): string {
  return parts
    .map((part) => {
      const label = MORPHEME_LABELS[part.kind](part.form);
      const meaning = [part.definition ?? "", ...part.glosses]
        .filter((text) => text !== "")
        .join("; ");

      return meaning === "" ? label : `${label} (${meaning})`;
    })
    .join(" + ");
}

/** Each candidate's description and root forms from its parts, in the order of `candidates`. */
export function groupDescriptions(
  candidates: readonly { form: string; id: string }[],
  rows: readonly PartRow[],
): CandidateDescription[] {
  return candidates.map(({ form, id }) => {
    const parts = rows.filter((row) => row.candidateId === id);

    return {
      candidateId: id,
      description: describeParts(parts),
      form,
      rootForms: parts
        .filter(({ kind }) => kind === "root")
        .map((part) => part.form),
    };
  });
}

/** The reply as the sense ids each candidate's judgment names, by position; one missing, repeated or naming no listed sense gives nothing. */
export function interpretJudgments(
  output: z.output<typeof judgmentsSchema>,
  neighborLists: readonly (readonly Neighbor[])[],
): (string[] | undefined)[] {
  const judged = Array.from(
    { length: neighborLists.length },
    (): string[] | undefined => undefined,
  );

  for (const entry of output.judgments) {
    const { candidate, carriedBy } = entry;
    const listed = neighborLists[candidate - 1];

    if (
      listed !== undefined &&
      judged[candidate - 1] === undefined &&
      carriedBy.every((number) => number >= 1 && number <= listed.length)
    ) {
      const carried = new Set(carriedBy);

      judged[candidate - 1] = listed
        .filter((_, index) => carried.has(index + 1))
        .map(({ senseId }) => senseId);
    }
  }

  return judged;
}

/** What the judge is shown of a candidate, and with the instructions what is hashed as its input. */
export function judgedInput(candidate: NeighboredCandidate): string {
  const senses = candidate.neighbors.map(
    ({ gloss, lemma, partOfSpeech }, index) =>
      `${index + 1}. ${plain(lemma)} (${plain(partOfSpeech)}): ${plain(gloss)}`,
  );

  return [
    plain(candidate.form),
    `Meaning: ${plain(candidate.description)}`,
    "Similar senses:",
    ...senses,
  ].join("\n");
}

/** The request for one group: the instructions, then each candidate in its own numbered tag. */
export function judgmentPrompt(inputs: readonly string[]): string {
  return [
    JUDGE_INSTRUCTIONS,
    ...inputs.map(
      (input, index) => `<candidate n="${index + 1}">\n${input}\n</candidate>`,
    ),
  ].join("\n\n");
}

/** The request for one group: the instructions, then each reading in its own numbered tag. */
export function readingPrompt(group: readonly PendingReading[]): string {
  return [
    READING_JUDGE_INSTRUCTIONS,
    ...group.map(
      (reading, index) =>
        `<reading n="${index + 1}">\n${readingText(reading)}\n</reading>`,
    ),
  ].join("\n\n");
}

/** The first `count` neighbor senses that are of neither a word spelled as one of the roots nor an affix entry. */
export function withoutRootsAndAffixes(
  neighbors: readonly Neighbor[],
  rootForms: readonly string[],
  count: number,
): Neighbor[] {
  const roots = new Set(rootForms);

  return neighbors
    .filter(
      ({ lemma, partOfSpeech }) =>
        !roots.has(lemma.toLowerCase()) &&
        !AFFIX_PARTS_OF_SPEECH.includes(partOfSpeech),
    )
    .slice(0, count);
}

// 🔏 Private Functions

/** The text on one line with no angle brackets, so it cannot open or close a tag. */
function plain(text: string): string {
  return text.replaceAll(/[\r\n]+/gu, " ").replaceAll(/[<>]/gu, "");
}

/** What the judge is shown of a reading. */
function readingText(reading: PendingReading): string {
  const nearest =
    reading.nearestLemma === null
      ? "Nearest existing word: none found"
      : `Nearest existing word: ${plain(reading.nearestLemma)} (similarity ${(reading.nearestSimilarity ?? 0).toFixed(2)})`;

  return [
    plain(reading.form),
    `Meaning: ${plain(reading.gloss ?? reading.form)}`,
    nearest,
  ].join("\n");
}
