import { PENDING_DECISION, REVIEW_FORMAT } from "./export-candidates.constants";

import type {
  CandidateEvidence,
  CandidatePartEvidence,
} from "./export-candidates.types";

// 🌎 Public Functions

/** One candidate's section, ranked `rank`, with an undecided decision. */
export function renderCandidate(
  candidate: CandidateEvidence,
  rank: number,
): string {
  return [
    `## ${rank}. ${candidate.form}`,
    "",
    `- Candidate: ${candidate.id}`,
    "- Parts:",
    ...candidate.parts.map((part) => renderPart(part)),
    `- Form assay: ${candidate.formVerdict ?? "pending"}`,
    `- Attestation assay: ${candidate.attestationVerdict ?? "pending"}`,
    `- Attestation source: ${candidate.attestationSource ?? "none"}`,
    `- Occupancies: ${candidate.occupancies}`,
    `- Support: ${candidate.support}`,
    `- Meaning verdict: ${renderMeaning(candidate)}`,
    `- Decision: ${PENDING_DECISION}`,
    "- Definition:",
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
    `- Exported: ${candidates.length} of ${total} surviving candidates, from rank ${offset + 1}`,
    "",
    "Set each Decision to approved, rejected or pending, and write a Definition",
    "for each approved candidate. Change nothing else.",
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

/** A morpheme as `form (kind): definition`, the definition only if induced. */
function renderPart({ definition, form, kind }: CandidatePartEvidence): string {
  const sense = definition === null ? "" : `: ${oneLine(definition)}`;

  return `  - ${form} (${kind})${sense}`;
}
