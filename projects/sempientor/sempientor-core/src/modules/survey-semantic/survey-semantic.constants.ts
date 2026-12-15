import { z } from "zod";

import { reduceDomainInputSchema } from "./modules/reduce-domain/reduce-domain.constants";

// 🔐 Private Constants

// 🔑 Public Constants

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

// $1 is the survey, $2 the forms, $3 their ranks, $4 their occupied neighbors and $5 their cells as JSON; a cell already recorded stays as it was.
/** Records the cell of each candidate that has none. */
export const SEMANTIC_CELLS_SQL = `
  insert into semantic_cells (candidate_id, rank, occupied_neighbors, cell)
  select c.id, x.rank, x.occupied_neighbors, x.cell::jsonb
    from unnest($2::text[], $3::smallint[], $4::smallint[], $5::text[])
           as x (form, rank, occupied_neighbors, cell)
    join candidates c on c.survey_id = $1 and c.form = x.form
  on conflict on constraint semantic_cells_candidate do nothing`;

// $1 is the survey.
/** Counts the candidates the survey holds. */
export const CANDIDATE_COUNT_SQL = `
  select count(*)::int as count from candidates where survey_id = $1`;
