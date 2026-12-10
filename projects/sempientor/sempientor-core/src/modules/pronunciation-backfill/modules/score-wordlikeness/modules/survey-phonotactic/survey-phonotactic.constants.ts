import { z } from "zod";

import { surveyKind } from "@codebase/sempientor-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** Marks a survey's parameters as a phonotactic survey's. */
export const SURVEY_MARKER = "phonotactic";

// The survey_kind enum has no phonotactic value and the survey tables stay as they are, so the marker in the parameters tells the surveys apart.
/** The kind a phonotactic survey is stored under. */
export const PHONOTACTIC_SURVEY_KIND = surveyKind.morphological;

/** Gap candidates kept by default, highest score first. */
export const DEFAULT_LIMIT = 10_000;

/** What a phonotactic survey is told; each field defaults. */
export const surveyPhonotacticInputSchema = z.strictObject({
  limit: z.number().int().min(1).default(DEFAULT_LIMIT),
  maximumCoda: z.number().int().min(0).default(3),
  maximumNucleus: z.number().int().min(1).default(2),
  maximumOnset: z.number().int().min(0).default(3),
  minimumCount: z.number().int().min(1).default(5),
});

// $1 is the kind, $2 the parameters; the natural key makes the key order irrelevant.
/** The survey for the parameters, created once and touched on a rerun. */
export const SURVEY_SQL = `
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

// $1 is the survey, $2 the forms and $3 the words, paired by position.
/** Links candidates to the words whose pronunciation is their form. */
export const OCCUPANCIES_SQL = `
  insert into occupancies (candidate_id, word_id)
  select c.id, o.word_id
    from unnest($2::text[], $3::uuid[]) as o (form, word_id)
    join candidates c on c.survey_id = $1 and c.form = o.form
  on conflict on constraint occupancies_candidate_word do nothing
  returning id`;
