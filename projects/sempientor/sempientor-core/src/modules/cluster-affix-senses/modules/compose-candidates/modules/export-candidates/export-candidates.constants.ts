import { z } from "zod";

import { SHOWN_BY_DEFAULT_SQL } from "../../compose-candidates.constants";

// 🔐 Private Constants

/** A uuid, which the database stores as the key of a row. */
const idSchema = z.uuid();

// 🔑 Public Constants

/** Readings in a batch when no limit is given. */
export const DEFAULT_BATCH_LIMIT = 50;

/** The most candidates one batch may hold. */
export const MAXIMUM_BATCH_LIMIT = 1000;

/** The format name and version on the first line of an export. */
export const REVIEW_FORMAT = "sempientor-review 1";

/** The instructions written under the header of every export. */
export const REVIEW_INSTRUCTIONS = [
  "Set each Decision to approved, rejected or pending, and write a Definition",
  "for each approved candidate. Change nothing else. When the file is read back:",
  "- A section is identified by its Candidate id, never by its rank.",
  "- The first Candidate, Decision and Definition line of a section counts.",
  "- A Decision is read without regard to case or surrounding spaces.",
  "- A Definition runs to the next heading, so none of its lines may start with",
  "  two number signs and a space; such a section is rejected.",
  "- Keep Candidate and Decision above the Definition; one below it rejects the section.",
  "- Lines of evidence are ignored. Windows line endings and trailing spaces are fine.",
] as const;

/** The decision of a candidate no one has decided. */
export const PENDING_DECISION = "pending";

/** A survey and the batch of it to export. */
export const exportCandidatesInputSchema = z.strictObject({
  includeDecided: z.boolean().default(false),
  includePending: z.boolean().default(false),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAXIMUM_BATCH_LIMIT)
    .default(DEFAULT_BATCH_LIMIT),
  offset: z.number().int().min(0).default(0),
  surveyId: idSchema,
});

// $1 survey. One row means the survey exists.
/** The survey a batch is exported from. */
export const SURVEY_EXISTS_SQL = `select id from surveys where id = $1`;

// $1 survey, $2 include unjudged, $3 limit, $4 offset, $5 include decided. The default
// filter is the syntax rule: no breaking spelling, and no existing word unless it has a new sense.
// A failed meaning judgment is left out, as before.
// Rank: score, then form, then id.
/** One batch of ranked readings with their parts and flags. */
export const EXPORT_READINGS_SQL = `
  with evidence as (
    select r.id, r.form, r.score, r.productivity, r.typicality, r.familiarity,
           r.judge_rating as "judgeRating", r.meaning_verdict as "meaningVerdict",
           r.part_of_speech_matches as "partOfSpeechMatches",
           r.breaks_spelling as "breaksSpelling", r.word_id as "wordId",
           r.new_sense as "newSense", r.review_decision as "reviewDecision",
           r.definition,
           coalesce((select json_agg(json_build_object(
                       'definition', s.definition, 'form', m.form,
                       'kind', m.kind::text)
                       order by p.position)
                       from coinage_reading_parts p
                       join morpheme_forms m on m.id = p.morpheme_id
                       left join morpheme_senses s on s.id = p.sense_id
                      where p.coinage_id = r.id), '[]'::json) as parts
      from coinage_readings r
     where r.survey_id = $1
       and (r.meaning_verdict is not null or $2)
       and (r.meaning_verdict is null or r.meaning_verdict = 'passed')
       and (r.review_decision is null or $5)
       and ${SHOWN_BY_DEFAULT_SQL})
  select e.*, count(*) over()::int as total
    from evidence e
   order by e.score desc, e.form, e.id
   limit $3 offset $4`;

/** A survey that does not exist cannot be exported. */
export class SurveyNotFoundError extends Error {
  constructor(surveyId: string) {
    super(`Survey ${surveyId} does not exist.`);
    this.name = "SurveyNotFoundError";
  }
}
