import { z } from "zod";

import { DEFAULT_JUDGE_BATCH_SIZE } from "../block-meaning/block-meaning.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The phases of an assay in order, each a loop over the readings it still has to do. */
export const ASSAY_PHASES = ["embed", "nearest", "judge"] as const;

/** What a survey assay is told; only the survey is required. */
export const assaySurveyInputSchema = z.strictObject({
  judgeBatchSize: z
    .number()
    .int()
    .min(1)
    .max(50)
    .default(DEFAULT_JUDGE_BATCH_SIZE),
  limit: z.number().int().min(1).optional(),
  surveyId: z.uuid(),
});

// $1 is the survey. A survey with no marker in its parameters reads null.
/** The marker a survey's parameters carry. */
export const SURVEY_MARKER_SQL = `
  select parameters ->> 'survey' as marker from surveys where id = $1`;
