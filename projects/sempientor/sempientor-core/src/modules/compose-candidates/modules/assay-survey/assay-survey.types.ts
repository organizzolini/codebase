// 🏷️ Types

import type { BlockedCandidate } from "../block-meaning/block-meaning.types";
import type { assaySurveyInputSchema } from "./assay-survey.constants";
import type { AttestCandidatesSummary } from "./modules/attest-candidates/attest-candidates.types";
import type { z } from "zod";

/** What a survey assay is asked. */
export type AssaySurveyInput = z.input<typeof assaySurveyInputSchema>;

/** What a survey assay is asked, with the defaults filled in. */
export type AssaySurveyOptions = z.output<typeof assaySurveyInputSchema>;

/** What one survey assay did, assay by assay. */
export interface AssaySurveySummary {
  /** Attestation over the candidates form blocking left pending in this run. */
  readonly attestation: AttestCandidatesSummary;

  /** Form blocking: the survey's recorded totals. */
  readonly form: FormSummary;

  /** Meaning blocking over this run's pages of pending candidates. */
  readonly meaning: MeaningSummary;

  /** Whether the daily quota ended the run; the survey resumes on rerun. */
  readonly quotaExhausted: boolean;

  /** The survey assayed. */
  readonly surveyId: string;
}

/** What form blocking left recorded on the survey. */
export interface FormSummary {
  /** Candidates whose form verdict this run wrote or changed. */
  readonly changed: number;

  /** Candidates an attested word is spelled as, failed. */
  readonly failed: number;

  /** Candidates no attested word is spelled as, passed. */
  readonly passed: number;
}

/** Meaning blocking added up over a run's pages. */
export interface MeaningSummary {
  /** The candidates the judge failed, with the senses it named. */
  readonly blocked: readonly BlockedCandidate[];

  /** Embedding requests the run sent. */
  readonly embedRequests: number;

  /** Candidates failed: a different word carries the meaning. */
  readonly failed: number;

  /** Judging requests the run sent. */
  readonly judgeRequests: number;

  /** The model that judged; null when no page was taken. */
  readonly model: null | string;

  /** Pages of pending candidates the run took. */
  readonly pages: number;

  /** Candidates passed: no different word carries the meaning. */
  readonly passed: number;

  /** Pending candidates the run took, whatever came of them. */
  readonly pending: number;

  /** Candidates left pending because the reply omitted or garbled them. */
  readonly unjudged: number;

  /** Candidates left pending because the search found no sense to judge. */
  readonly unsearched: number;

  /** The implementation that judged; null when no page was taken. */
  readonly version: null | string;
}
