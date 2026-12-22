// 🏷️ Types

import type {
  ASSAY_PHASES,
  assaySurveyInputSchema,
} from "./assay-survey.constants";
import type { BatchState } from "@codebase/inference";
import type { z } from "zod";

/** What every batch of one invocation shares. */
export interface AssayContext {
  readonly judgeBatchSize: number;
  readonly surveyId: string;
  readonly tally: Tally;
}

/** A phase of the assay. */
export type AssayPhase = (typeof ASSAY_PHASES)[number];

/** A saved run's phase and its cursor within that phase. */
export interface AssayState extends BatchState {
  /** The phase the next batch belongs to. */
  phase: AssayPhase;

  /** Readings a judge reply left unrated, which the run does not offer again. */
  unrated: string[];

  /** The coinages of the wave in hand, in judging order; empty before the first. */
  wave: string[];
}

/** What a survey assay is asked. */
export type AssaySurveyInput = z.input<typeof assaySurveyInputSchema>;

/** What one assay invocation did. */
export interface AssaySurveySummary {
  /** Readings whose gloss this invocation embedded. */
  readonly embedded: number;

  /** Requests to embed this invocation sent. */
  readonly embedRequests: number;

  /** Whether all three phases are done. */
  readonly finished: boolean;

  /** Readings the judge rated this invocation. */
  readonly judged: number;

  /** Requests to the judge this invocation sent. */
  readonly judgeRequests: number;

  /** The model that judged. */
  readonly model: string;

  /** The phase the run is in, or ended in. */
  readonly phase: AssayPhase;

  /** Readings placed against their nearest word this invocation. */
  readonly placed: number;

  /** Whether the daily quota ended the invocation. */
  readonly quotaExhausted: boolean;

  /** Whether an unfinished run was picked up. */
  readonly resumed: boolean;

  /** What cut the invocation short, if anything. */
  readonly stoppedBy?: "budget" | "quota";

  /** The survey assayed. */
  readonly surveyId: string;

  /** Readings a reply left unrated, to be offered again by the next run. */
  readonly unrated: number;
}

/** What an invocation counts as it goes. */
export interface Tally {
  embedded: number;
  embedRequests: number;
  judged: number;
  judgeRequests: number;
  placed: number;
  unrated: number;
}
