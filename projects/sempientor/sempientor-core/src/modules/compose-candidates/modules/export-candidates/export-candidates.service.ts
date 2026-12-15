import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  EXPORT_CANDIDATES_SQL,
  exportCandidatesInputSchema,
  PENDING_DECISION,
  REVIEW_FORMAT,
  REVIEW_INSTRUCTIONS,
  SURVEY_EXISTS_SQL,
  SurveyNotFoundError,
} from "./export-candidates.constants";

import type {
  CandidateEvidence,
  CandidatePartEvidence,
  ExportCandidatesInput,
  ExportedCandidates,
} from "./export-candidates.types";

/**
 * Exports a ranked batch of a survey's surviving candidates, with the
 * evidence behind each, as a Markdown review file a person can mark up.
 * It only reads, so the same database state exports the same text.
 */
@Injectable()
export class ExportCandidatesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many candidates survive, read from the first rank when a batch is empty. */
  private async countSurvivors(
    surveyId: string,
    includePending: boolean,
    includeDecided: boolean,
  ): Promise<number> {
    const [first] = await this.dataSource.query<{ total: number }[]>(
      EXPORT_CANDIDATES_SQL,
      [surveyId, includePending, 1, 0, includeDecided],
    );

    return first?.total ?? 0;
  }

  /** The count line: what the batch holds, or that its rank is past the end. */
  private exportedLine(count: number, offset: number, total: number): string {
    if (count === 0 && total > 0) {
      return `- Exported: none, rank ${offset + 1} is past the ${total} surviving candidates`;
    }

    return `- Exported: ${count} of ${total} surviving candidates, from rank ${offset + 1}`;
  }

  /** The text on one line, its whitespace collapsed. */
  private oneLine(text: string): string {
    return text.replaceAll(/\s+/g, " ").trim();
  }

  /** The latest meaning verdict with its model, version and time, or none. */
  private renderMeaning(candidate: CandidateEvidence): string {
    if (candidate.meaningVerdict === null) return "none";

    const when = candidate.meaningAt?.toISOString() ?? "unknown time";

    return `${candidate.meaningVerdict} (${candidate.model} ${candidate.modelVersion}, ${when})`;
  }

  /** What the candidate is made of: its morphemes, or for an empty cell its bounds and nearest senses. */
  private renderOrigin(candidate: CandidateEvidence): string[] {
    const { cell } = candidate;

    if (cell === null) {
      return [
        "- Parts:",
        ...candidate.parts.map((part) => this.renderPart(part)),
      ];
    }

    return [
      "- Cell:",
      ...cell.bounds.map(
        ({ axis, bin, bins, from, to }) =>
          `  - ${this.oneLine(axis)}: bin ${bin} of ${bins}, from ${from.toFixed(3)} to ${to.toFixed(3)}`,
      ),
      "- Nearest senses:",
      ...cell.neighbors.map(
        ({ distance, lemma, partOfSpeech }) =>
          `  - ${this.oneLine(lemma)} (${this.oneLine(partOfSpeech)}), ${distance.toFixed(3)} away`,
      ),
    ];
  }

  /** A morpheme as `form (kind): definition`, the definition only if induced. */
  private renderPart({
    definition,
    form,
    kind,
  }: CandidatePartEvidence): string {
    const sense = definition === null ? "" : `: ${this.oneLine(definition)}`;

    return `  - ${form} (${kind})${sense}`;
  }

  // 🌎 Public Methods

  /** Renders the top surviving candidates of a survey; throws if the survey is missing. */
  async exportCandidates(
    input: ExportCandidatesInput,
  ): Promise<ExportedCandidates> {
    const { includeDecided, includePending, limit, offset, surveyId } =
      exportCandidatesInputSchema.parse(input);
    const surveys = await this.dataSource.query<unknown[]>(SURVEY_EXISTS_SQL, [
      surveyId,
    ]);

    if (surveys.length === 0) throw new SurveyNotFoundError(surveyId);

    const rows = await this.dataSource.query<
      (CandidateEvidence & {
        readonly cellRank: null | number;
        readonly total: number;
      })[]
    >(EXPORT_CANDIDATES_SQL, [
      surveyId,
      includePending,
      limit,
      offset,
      includeDecided,
    ]);
    const total =
      rows[0]?.total ??
      (offset > 0
        ? await this.countSurvivors(surveyId, includePending, includeDecided)
        : 0);
    const candidates = rows.map(
      ({ cellRank: _cellRank, total: _total, ...candidate }) => candidate,
    );

    return {
      candidates,
      exported: candidates.length,
      surveyId,
      text: this.renderReview({ candidates, offset, surveyId, total }),
      total,
    };
  }

  /** One candidate's section, ranked `rank`, with its current decision and definition. */
  renderCandidate(candidate: CandidateEvidence, rank: number): string {
    return [
      `## ${rank}. ${this.oneLine(candidate.form)}`,
      "",
      `- Candidate: ${candidate.id}`,
      ...this.renderOrigin(candidate),
      `- Form assay: ${candidate.formVerdict ?? "pending"}`,
      `- Attestation assay: ${candidate.attestationVerdict ?? "pending"}`,
      `- Attestation source: ${candidate.attestationSource ?? "none"}`,
      `- Occupancies: ${candidate.occupancies}`,
      `- Support: ${candidate.support}`,
      `- Meaning verdict: ${this.renderMeaning(candidate)}`,
      `- Decision: ${candidate.currentDecision ?? PENDING_DECISION}`,
      `- Definition:${candidate.currentDefinition === null ? "" : ` ${candidate.currentDefinition}`}`,
      "",
    ].join("\n");
  }

  /** The review file: a header, then one section per candidate in rank order. */
  renderReview(input: {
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
      this.exportedLine(candidates.length, offset, total),
      "",
      ...REVIEW_INSTRUCTIONS,
      "",
    ];

    return [
      ...header,
      ...candidates.map((candidate, index) =>
        this.renderCandidate(candidate, offset + index + 1),
      ),
    ].join("\n");
  }
}
