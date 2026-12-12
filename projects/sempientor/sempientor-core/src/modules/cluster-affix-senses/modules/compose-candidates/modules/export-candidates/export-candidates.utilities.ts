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

/** One candidate's section, ranked `rank`, with its current decision and definition. */
export function renderCandidate(
  candidate: CandidateEvidence,
  rank: number,
): string {
  return [
    `## ${rank}. ${oneLine(candidate.form)}`,
    "",
    `- Candidate: ${candidate.id}`,
    ...renderOrigin(candidate),
    `- Form assay: ${candidate.formVerdict ?? "pending"}`,
    `- Attestation assay: ${candidate.attestationVerdict ?? "pending"}`,
    `- Attestation source: ${candidate.attestationSource ?? "none"}`,
    `- Occupancies: ${candidate.occupancies}`,
    `- Support: ${candidate.support}`,
    `- Meaning verdict: ${renderMeaning(candidate)}`,
    `- Decision: ${candidate.currentDecision ?? PENDING_DECISION}`,
    `- Definition:${candidate.currentDefinition === null ? "" : ` ${candidate.currentDefinition}`}`,
    "",
  ].join("\n");
}

/** The review file: a header, then one section per candidate in rank order. */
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

/** The latest meaning verdict with its model, version and time, or none. */
function renderMeaning(candidate: CandidateEvidence): string {
  if (candidate.meaningVerdict === null) return "none";

  const when = candidate.meaningAt?.toISOString() ?? "unknown time";

  return `${candidate.meaningVerdict} (${candidate.model} ${candidate.modelVersion}, ${when})`;
}

/** What the candidate is made of: its morphemes, or for an empty cell its bounds and nearest senses. */
function renderOrigin(candidate: CandidateEvidence): string[] {
  const { cell } = candidate;

  if (cell === null) {
    return ["- Parts:", ...candidate.parts.map((part) => renderPart(part))];
  }

  return [
    "- Cell:",
    ...cell.bounds.map(
      ({ axis, bin, bins, from, to }) =>
        `  - ${oneLine(axis)}: bin ${bin} of ${bins}, from ${from.toFixed(3)} to ${to.toFixed(3)}`,
    ),
    "- Nearest senses:",
    ...cell.neighbors.map(
      ({ distance, lemma, partOfSpeech }) =>
        `  - ${oneLine(lemma)} (${oneLine(partOfSpeech)}), ${distance.toFixed(3)} away`,
    ),
  ];
}

/** A morpheme as `form (kind): definition`, the definition only if induced. */
function renderPart({ definition, form, kind }: CandidatePartEvidence): string {
  const sense = definition === null ? "" : `: ${oneLine(definition)}`;

  return `  - ${form} (${kind})${sense}`;
}
