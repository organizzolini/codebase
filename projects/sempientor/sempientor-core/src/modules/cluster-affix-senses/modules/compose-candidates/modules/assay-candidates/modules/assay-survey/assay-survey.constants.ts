import { z } from "zod";

import { attestCandidatesInputSchema } from "../attest-candidates/attest-candidates.constants";
import { blockMeaningInputSchema } from "../block-meaning/block-meaning.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** What a survey assay is told; only the survey is required. */
export const assaySurveyInputSchema = blockMeaningInputSchema
  .pick({ judgeBatchSize: true, neighbors: true, surveyId: true })
  .extend({
    limit: z.number().int().min(1).optional(),
    minimumOccurrences: attestCandidatesInputSchema.shape.minimumOccurrences,
    pageSize: blockMeaningInputSchema.shape.limit,
  });

/** The parameter marker of a survey of sounds. */
export const PHONOTACTIC_MARKER = "phonotactic";

// $1 is the survey. A survey with no marker in its parameters reads null.
/** The marker a survey's parameters carry. */
export const SURVEY_MARKER_SQL = `
  select parameters ->> 'survey' as marker from surveys where id = $1`;

// $1 is the survey. Counts the verdicts form blocking has recorded for it.
/** How many candidates of the survey failed and passed form blocking. */
export const FORM_COUNTS_SQL = `
  select count(*) filter (where form_verdict = 'failed') as failed,
         count(*) filter (where form_verdict = 'passed') as passed
    from candidates where survey_id = $1`;

/** A run that has taken no page, which pages add up from. */
export const EMPTY_MEANING = {
  blocked: [],
  embedRequests: 0,
  failed: 0,
  judgeRequests: 0,
  model: null,
  pages: 0,
  passed: 0,
  pending: 0,
  unjudged: 0,
  unsearched: 0,
  version: null,
} as const;
