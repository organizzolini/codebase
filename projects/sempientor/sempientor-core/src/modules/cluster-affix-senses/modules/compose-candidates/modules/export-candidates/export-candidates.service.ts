import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  EXPORT_CANDIDATES_SQL,
  exportCandidatesInputSchema,
  SURVEY_EXISTS_SQL,
  SurveyNotFoundError,
} from "./export-candidates.constants";
import { renderReview } from "./export-candidates.utilities";

import type {
  CandidateEvidence,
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
      text: renderReview({ candidates, offset, surveyId, total }),
      total,
    };
  }
}
