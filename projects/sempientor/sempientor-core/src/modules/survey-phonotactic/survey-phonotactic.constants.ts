import { z } from "zod";

import { surveyKind } from "@codebase/sempientor-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** Candidates written per statement. */
export const PHONOTACTIC_BATCH_SIZE = 1000;

/** Marks a survey's parameters as a phonotactic survey's. */
export const SURVEY_MARKER = "phonotactic";

// The survey_kind enum has no phonotactic value and the survey tables stay as they are, so the marker in the parameters tells the surveys apart.
/** The kind a phonotactic survey is stored under. */
export const PHONOTACTIC_SURVEY_KIND = surveyKind.morphological;

/** Gap forms kept by default, highest score first. */
export const PHONOTACTIC_DEFAULT_LIMIT = 10_000;

/** What a phonotactic survey is told; each field defaults. */
export const surveyPhonotacticInputSchema = z.strictObject({
  limit: z.number().int().min(1).default(PHONOTACTIC_DEFAULT_LIMIT),
  maximumCoda: z.number().int().min(0).default(3),
  maximumNucleus: z.number().int().min(1).default(2),
  maximumOnset: z.number().int().min(0).default(3),
  minimumCount: z.number().int().min(1).default(5),
});

// $1 is the kind, $2 the parameters; the natural key makes the key order irrelevant.
/** The survey for the parameters, created once and touched on a rerun. */
export const PHONOTACTIC_SURVEY_SQL = `
  insert into surveys (kind, parameters)
  values ($1::survey_kind, $2::jsonb)
  on conflict on constraint surveys_kind_parameters
  do update set updated_at = now()
  returning id`;

// $1 is the fewest word transcriptions a position must have.
/** The segments the corpus shows at each position often enough. */
export const SEGMENTS_SQL = `
  select slot::text as slot, slot_index as "slotIndex", segment
    from phonotactic_segments
   where occurrences >= $1`;

// $1 is the fewest word transcriptions a pair must have.
/** The adjacent pairs the corpus shows often enough. */
export const PAIRS_SQL = `
  select preceding, following
    from phonotactic_biphones
   where occurrences >= $1`;

// $1 is the language, $2 the last transcription of the previous page, $3 the page size.
/** One page of distinct phonemic transcriptions with the words that carry each. */
export const OCCUPANTS_SQL = `
  select p.ipa, array_agg(distinct w.id)::text[] as "wordIds"
    from pronunciations p
    join words w on w.id = p.word_id
   where w.language = $1 and p.ipa > $2 and p.ipa like '/%/'
   group by p.ipa
   order by p.ipa
   limit $3`;

// $1 is the survey, $2 the forms, $3 their scores and $4 the words pronounced as them, position by position. A row whose word or score changed since the last run takes the new ones, so it matches the summary; a returned row is one inserted or changed.
/** Adds missing gap rows; relinks those whose word or score changed. */
export const PHONOTACTIC_GAPS_SQL = `
  insert into phonotactic_gaps (survey_id, form, score, word_id)
  select $1, x.form, x.score, x.word_id
    from unnest($2::text[], $3::double precision[], $4::uuid[])
      as x (form, score, word_id)
  on conflict on constraint phonotactic_gaps_survey_form do update
    set word_id = excluded.word_id, score = excluded.score
  where (phonotactic_gaps.word_id, phonotactic_gaps.score)
        is distinct from (excluded.word_id, excluded.score)
  returning (xmax = 0) as inserted`;

// $1 is the survey, $2 the forms this run wrote; a row of an earlier run that no longer enumerates is removed.
/** Removes rows this run did not write. */
export const PHONOTACTIC_PRUNE_SQL = `
  delete from phonotactic_gaps
   where survey_id = $1 and form <> all($2::text[])`;

// $1 is the survey; a row with a word is attested, one without is a gap.
/** Counts rows whose word carries the sound, and rows without. */
export const PHONOTACTIC_COUNTS_SQL = `
  select count(*) filter (where word_id is not null)::int as occupied,
         count(*) filter (where word_id is null)::int as gap
    from phonotactic_gaps
   where survey_id = $1`;
