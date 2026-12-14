import {
  PENDING_DECISION,
  REVIEW_FORMAT,
  REVIEW_INSTRUCTIONS,
} from "./export-candidates.constants";

import type {
  CandidateEvidence,
  CandidatePartEvidence,
} from "./export-candidates.types";

// 🌎 Public Functions

/** One reading's section, ranked `rank`, with its score, flags, decision and definition. */
export function renderCandidate(
  candidate: CandidateEvidence,
  rank: number,
): string {
  return [
    `## ${rank}. ${oneLine(candidate.form)}`,
    "",
    `- Candidate: ${candidate.id}`,
    `- Score: ${candidate.score.toFixed(3)}`,
    `- Flags: ${renderFlags(candidate)}`,
    "- Parts:",
    ...candidate.parts.map((part) => renderPart(part)),
    `- Meaning verdict: ${candidate.meaningVerdict ?? "none"}`,
    `- Judge rating: ${candidate.judgeRating.toFixed(3)}`,
    `- Decision: ${candidate.reviewDecision ?? PENDING_DECISION}`,
    `- Definition:${candidate.definition === null ? "" : ` ${candidate.definition}`}`,
    "",
  ].join("\n");
}

/** The review file: a header, then one section per reading in rank order. */
export function renderReview(input: {
  readonly candidates: readonly CandidateEvidence[];
  readonly offset: number;
  readonly surveyId: string;
  readonly total: number;
}): string {
  const { candidates, offset, surveyId, total } = input;
  const header = [
    `# Candidate review (${REVIEW_FORMAT})`,
    "",
    `- Survey: ${surveyId}`,
    exportedLine(candidates.length, offset, total),
    "",
    ...REVIEW_INSTRUCTIONS,
    "",
  ];

  return [
    ...header,
    ...candidates.map((candidate, index) =>
      renderCandidate(candidate, offset + index + 1),
    ),
  ].join("\n");
}

// 🔏 Private Functions

/** The count line: what the batch holds, or that its rank is past the end. */
function exportedLine(count: number, offset: number, total: number): string {
  if (count === 0 && total > 0) {
    return `- Exported: none, rank ${offset + 1} is past the ${total} surviving candidates`;
  }

  return `- Exported: ${count} of ${total} surviving candidates, from rank ${offset + 1}`;
}

/** The text on one line, its whitespace collapsed. */
function oneLine(text: string): string {
  return text.replaceAll(/\s+/g, " ").trim();
}

/** The flags that hold, in a fixed order, or `none`. */
function renderFlags(candidate: CandidateEvidence): string {
  const flags = [
    candidate.breaksSpelling ? "breaks spelling" : "",
    candidate.wordId === null ? "" : "existing word",
    candidate.newSense ? "new sense" : "",
    candidate.partOfSpeechMatches ? "part of speech matches" : "",
  ].filter((flag) => flag !== "");

  return flags.length === 0 ? "none" : flags.join(", ");
}

/** A morpheme as `  - form (kind): definition`, the definition only if induced. */
function renderPart({ definition, form, kind }: CandidatePartEvidence): string {
  const sense = definition === null ? "" : `: ${oneLine(definition)}`;

  return `  - ${form} (${kind})${sense}`;
}
