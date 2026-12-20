import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  EXPORT_READINGS_SQL,
  exportCoinagesInputSchema,
  PENDING_DECISION,
  REVIEW_FORMAT,
  REVIEW_INSTRUCTIONS,
  SURVEY_EXISTS_SQL,
  SurveyNotFoundError,
} from "./export-coinages.constants";

import type {
  CoinageEvidence,
  CoinagePartEvidence,
  ExportCoinagesInput,
  ExportedCoinages,
} from "./export-coinages.types";

/**
 * Exports a ranked batch of a survey's surviving coinages, with the
 * evidence behind each, as a Markdown review file a person can mark up.
 * It only reads, so the same database state exports the same text.
 */
@Injectable()
export class ExportCoinagesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many coinages survive, read from the first rank when a batch is empty. */
  private async countSurvivors(
    surveyId: string,
    includePending: boolean,
    includeDecided: boolean,
  ): Promise<number> {
    const [first] = await this.dataSource.query<{ total: number }[]>(
      EXPORT_READINGS_SQL,
      [surveyId, includePending, 1, 0, includeDecided],
    );

    return first?.total ?? 0;
  }

  /** The count line: what the batch holds, or that its rank is past the end. */
  private exportedLine(count: number, offset: number, total: number): string {
    if (count === 0 && total > 0) {
      return `- Exported: none, rank ${offset + 1} is past the ${total} surviving coinages`;
    }

    return `- Exported: ${count} of ${total} surviving coinages, from rank ${offset + 1}`;
  }

  /** The text on one line, its whitespace collapsed. */
  private oneLine(text: string): string {
    return text.replaceAll(/\s+/g, " ").trim();
  }

  /** The flags that hold, in a fixed order, or `none`. */
  private renderFlags(coinage: CoinageEvidence): string {
    const flags = [
      coinage.breaksSpelling ? "breaks spelling" : "",
      coinage.wordId === null ? "" : "existing word",
      coinage.newSense ? "new sense" : "",
      coinage.partOfSpeechMatches ? "part of speech matches" : "",
    ].filter((flag) => flag !== "");

    return flags.length === 0 ? "none" : flags.join(", ");
  }

  /** A morpheme as `  - form (kind): definition`, the definition only if induced. */
  private renderPart({ definition, form, kind }: CoinagePartEvidence): string {
    const sense = definition === null ? "" : `: ${this.oneLine(definition)}`;

    return `  - ${form} (${kind})${sense}`;
  }

  // 🌎 Public Methods

  /** Renders the top surviving coinages of a survey; throws if the survey is missing. */
  async exportCoinages(input: ExportCoinagesInput): Promise<ExportedCoinages> {
    const { includeDecided, includePending, limit, offset, surveyId } =
      exportCoinagesInputSchema.parse(input);
    const surveys = await this.dataSource.query<unknown[]>(SURVEY_EXISTS_SQL, [
      surveyId,
    ]);

    if (surveys.length === 0) throw new SurveyNotFoundError(surveyId);

    const rows = await this.dataSource.query<
      (CoinageEvidence & { readonly total: number })[]
    >(EXPORT_READINGS_SQL, [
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
    const coinages = rows.map(({ total: _total, ...coinage }) => coinage);

    return {
      coinages,
      exported: coinages.length,
      surveyId,
      text: this.renderReview({ coinages, offset, surveyId, total }),
      total,
    };
  }

  /** One reading's section, ranked `rank`, with its score, flags, decision and definition. */
  renderCoinage(coinage: CoinageEvidence, rank: number): string {
    return [
      `## ${rank}. ${this.oneLine(coinage.form)}`,
      "",
      `- Coinage: ${coinage.id}`,
      `- Score: ${coinage.score.toFixed(3)}`,
      `- Flags: ${this.renderFlags(coinage)}`,
      "- Parts:",
      ...coinage.parts.map((part) => this.renderPart(part)),
      `- Meaning verdict: ${coinage.meaningVerdict ?? "none"}`,
      `- Judge rating: ${coinage.judgeRating.toFixed(3)}`,
      `- Decision: ${coinage.reviewDecision ?? PENDING_DECISION}`,
      `- Definition:${coinage.definition === null ? "" : ` ${coinage.definition}`}`,
      "",
    ].join("\n");
  }

  /** The review file: a header, then one section per reading in rank order. */
  renderReview(input: {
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
      this.exportedLine(coinages.length, offset, total),
      "",
      ...REVIEW_INSTRUCTIONS,
      "",
    ];

    return [
      ...header,
      ...coinages.map((coinage, index) =>
        this.renderCoinage(coinage, offset + index + 1),
      ),
    ].join("\n");
  }
}
