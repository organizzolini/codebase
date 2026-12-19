import { z } from "zod";

import { reduceDomainInputSchema } from "./modules/reduce-domain/reduce-domain.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Candidates written per statement. */
export const GAP_BATCH_SIZE = 1000;

/** Marks a survey's parameters as a semantic survey's. */
export const SEMANTIC_SURVEY_MARKER = "semantic";

/** Fewest bins per axis. */
export const MINIMUM_BINS = 2;

/** Most bins per axis, so five axes stay under 100,000 cells. */
export const MAXIMUM_BINS = 10;

/** Bins per axis when none are asked for. */
export const DEFAULT_BINS = 5;

/** Most empty cells recorded when no limit is asked for. */
export const DEFAULT_LIMIT = 200;

/** Most empty cells one run may record. */
export const MAXIMUM_LIMIT = 10_000;

/** Domain senses kept beside a cell as its nearest. */
export const NEIGHBOR_COUNT = 3;

/** Slack that keeps a point on an edge in the upper bin. */
export const EDGE_TOLERANCE = 1e-9;

/** Ranges narrower than this are one bin. */
export const DEGENERATE_RANGE = 1e-9;

/** The domain, the bins per axis and the cap. */
export const surveySemanticInputSchema = reduceDomainInputSchema.extend({
  bins: z.int().min(MINIMUM_BINS).max(MAXIMUM_BINS).default(DEFAULT_BINS),
  limit: z.int().min(1).max(MAXIMUM_LIMIT).default(DEFAULT_LIMIT),
});

// $1 is the survey; its recorded cells are compared by label, which the bounds spell.
/** The cells the survey already holds. */
export const RECORDED_CELLS_SQL = `
  select cell from semantic_gaps where survey_id = $1`;

// $1 is the survey, $2 the cells as JSON, $3 their ranks and $4 their occupied neighbors, position by position.
/** Adds the cell rows the survey lacks. */
export const SEMANTIC_GAPS_SQL = `
  insert into semantic_gaps (survey_id, cell, rank, occupied_neighbors)
  select $1, x.cell::jsonb, x.rank, x.occupied_neighbors
    from unnest($2::text[], $3::smallint[], $4::smallint[])
      as x (cell, rank, occupied_neighbors)`;

// $1 is the survey.
/** Counts the cells the survey holds. */
export const GAP_COUNT_SQL = `
  select count(*)::int as count from semantic_gaps where survey_id = $1`;
