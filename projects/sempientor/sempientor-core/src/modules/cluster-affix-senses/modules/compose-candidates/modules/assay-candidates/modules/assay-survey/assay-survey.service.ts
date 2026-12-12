import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  SEMANTIC_SURVEY_MARKER,
  SURVEY_MARKER,
} from "../../../../compose-candidates.constants";
import { AssayCandidatesService } from "../../assay-candidates.service";
import { AttestCandidatesService } from "../attest-candidates/attest-candidates.service";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";

import {
  assaySurveyInputSchema,
  EMPTY_MEANING,
  FORM_COUNTS_SQL,
  SURVEY_MARKER_SQL,
} from "./assay-survey.constants";
import { addPage } from "./assay-survey.utilities";

import type {
  AssaySurveyInput,
  AssaySurveyOptions,
  AssaySurveySummary,
  FormSummary,
  MeaningSummary,
} from "./assay-survey.types";

/**
 * Runs a survey's candidates through the assays in cost order: form blocking,
 * then attestation, then meaning blocking, the only one that asks a model.
 * A spent daily quota ends the run with `quotaExhausted` set and everything
 * recorded kept, and a rerun resumes at the candidates still pending.
 */
@Injectable()
export class AssaySurveyService {
  // 🏗 Dependency Injection

  constructor(
    private readonly assayCandidates: AssayCandidatesService,
    private readonly attestCandidates: AttestCandidatesService,
    private readonly blockMeaning: BlockMeaningService,
    private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Records form blocking and returns the survey's totals with how many verdicts changed. */
  private async assayForm(surveyId: string): Promise<FormSummary> {
    const changed = await this.assayCandidates.assayFormBlocking(surveyId);
    const [counts] = await this.dataSource.query<
      { failed: string; passed: string }[]
    >(FORM_COUNTS_SQL, [surveyId]);

    return {
      changed,
      failed: Number(counts?.failed),
      passed: Number(counts?.passed),
    };
  }

  /** Pages through the pending candidates after `offset` of them until none is left, the limit is met or the quota is spent. */
  private async assayMeaning({
    judgeBatchSize,
    limit,
    neighbors,
    offset,
    pageSize,
    surveyId,
  }: AssaySurveyOptions): Promise<{
    meaning: MeaningSummary;
    quotaExhausted: boolean;
  }> {
    let meaning: MeaningSummary = EMPTY_MEANING;
    let quotaExhausted = false;
    let remaining = limit ?? Number.POSITIVE_INFINITY;
    // Answered candidates stop being pending, so only the unanswered ones still ahead of the next page push its offset.
    let unanswered = 0;

    while (remaining > 0 && !quotaExhausted) {
      const page = await this.blockMeaning.blockMeaning({
        judgeBatchSize,
        limit: Math.min(remaining, pageSize),
        neighbors,
        offset: offset + unanswered,
        surveyId,
      });

      meaning = addPage(meaning, page);
      quotaExhausted = page.quotaExhausted;
      // Only answered candidates count, so unanswered ones at the head do not use up the limit.
      remaining -= page.passed + page.failed;
      unanswered += page.pending - page.passed - page.failed;

      if (page.pending === 0) {
        break;
      }
    }

    return { meaning, quotaExhausted };
  }

  /** Rejects a phonotactic or semantic survey, whose candidates are no spellings for the assays to judge. */
  private async rejectSurveyWithoutSpellings(surveyId: string): Promise<void> {
    const [row] = await this.dataSource.query<{ marker: null | string }[]>(
      SURVEY_MARKER_SQL,
      [surveyId],
    );

    if (row === undefined) {
      throw new Error(`Survey ${surveyId} does not exist.`);
    }

    if (row.marker === SURVEY_MARKER) {
      throw new Error(
        `Survey ${surveyId} is a phonotactic survey: its candidates are sound sequences, and the form, attestation and meaning assays judge spellings.`,
      );
    }

    if (row.marker === SEMANTIC_SURVEY_MARKER) {
      throw new Error(
        `Survey ${surveyId} is a semantic survey: its candidates are empty cells of a space of meanings with no spelling, and the form, attestation and meaning assays judge spellings.`,
      );
    }
  }

  // 🌎 Public Methods

  /** Assays the survey in cost order and reports what each removed; a quota stop is no error; phonotactic and semantic surveys are rejected. */
  async assaySurvey(input: AssaySurveyInput): Promise<AssaySurveySummary> {
    const parsed = assaySurveyInputSchema.parse(input);

    await this.rejectSurveyWithoutSpellings(parsed.surveyId);

    const form = await this.assayForm(parsed.surveyId);
    const attestation = await this.attestCandidates.attestCandidates({
      minimumOccurrences: parsed.minimumOccurrences,
      surveyId: parsed.surveyId,
    });
    const { meaning, quotaExhausted } = await this.assayMeaning(parsed);

    return {
      attestation,
      form,
      meaning,
      quotaExhausted,
      surveyId: parsed.surveyId,
    };
  }
}
