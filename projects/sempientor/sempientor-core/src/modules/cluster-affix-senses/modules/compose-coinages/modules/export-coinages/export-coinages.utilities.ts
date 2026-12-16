import {
  PENDING_DECISION,
  REVIEW_FORMAT,
  REVIEW_INSTRUCTIONS,
} from "./export-coinages.constants";

import type {
  CoinageEvidence,
  CoinagePartEvidence,
} from "./export-coinages.types";

// 🌎 Public Functions

/** One reading's section, ranked `rank`, with its score, flags, decision and definition. */
export function renderCoinage(coinage: CoinageEvidence, rank: number): string {
  return [
    `## ${rank}. ${oneLine(coinage.form)}`,
    "",
    `- Coinage: ${coinage.id}`,
    `- Score: ${coinage.score.toFixed(3)}`,
    `- Flags: ${renderFlags(coinage)}`,
    "- Parts:",
    ...coinage.parts.map((part) => renderPart(part)),
    `- Meaning verdict: ${coinage.meaningVerdict ?? "none"}`,
    `- Judge rating: ${coinage.judgeRating.toFixed(3)}`,
    `- Decision: ${coinage.reviewDecision ?? PENDING_DECISION}`,
    `- Definition:${coinage.definition === null ? "" : ` ${coinage.definition}`}`,
    "",
  ].join("\n");
}

/** The review file: a header, then one section per reading in rank order. */
export function renderReview(input: {
  readonly coinages: readonly CoinageEvidence[];
  readonly offset: number;
  readonly surveyId: string;
  readonly total: number;
}): string {
  const { coinages, offset, surveyId, total } = input;
  const header = [
    `# Coinage review (${REVIEW_FORMAT})`,
    "",
    `- Survey: ${surveyId}`,
    exportedLine(coinages.length, offset, total),
    "",
    ...REVIEW_INSTRUCTIONS,
    "",
  ];

  return [
    ...header,
    ...coinages.map((coinage, index) =>
      renderCoinage(coinage, offset + index + 1),
    ),
  ].join("\n");
}

// 🔏 Private Functions

/** The count line: what the batch holds, or that its rank is past the end. */
function exportedLine(count: number, offset: number, total: number): string {
  if (count === 0 && total > 0) {
    return `- Exported: none, rank ${offset + 1} is past the ${total} surviving coinages`;
  }

  return `- Exported: ${count} of ${total} surviving coinages, from rank ${offset + 1}`;
}

/** The text on one line, its whitespace collapsed. */
function oneLine(text: string): string {
  return text.replaceAll(/\s+/g, " ").trim();
}

/** The flags that hold, in a fixed order, or `none`. */
function renderFlags(coinage: CoinageEvidence): string {
  const flags = [
    coinage.breaksSpelling ? "breaks spelling" : "",
    coinage.wordId === null ? "" : "existing word",
    coinage.newSense ? "new sense" : "",
    coinage.partOfSpeechMatches ? "part of speech matches" : "",
  ].filter((flag) => flag !== "");

  return flags.length === 0 ? "none" : flags.join(", ");
}

/** A morpheme as `  - form (kind): definition`, the definition only if induced. */
function renderPart({ definition, form, kind }: CoinagePartEvidence): string {
  const sense = definition === null ? "" : `: ${oneLine(definition)}`;

  return `  - ${form} (${kind})${sense}`;
}
