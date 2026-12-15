import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  EXPORT_READINGS_SQL,
  exportCoinagesInputSchema,
  SURVEY_EXISTS_SQL,
  SurveyNotFoundError,
} from "./export-coinages.constants";
import { renderReview } from "./export-coinages.utilities";

import type {
  CoinageEvidence,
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
      text: renderReview({ coinages, offset, surveyId, total }),
      total,
    };
  }
}
