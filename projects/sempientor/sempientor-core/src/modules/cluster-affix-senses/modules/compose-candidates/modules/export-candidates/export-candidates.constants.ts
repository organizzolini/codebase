import { z } from "zod";

// 🔐 Private Constants

/** A uuid, which the database stores as the key of a row. */
const idSchema = z.uuid();

// 🔑 Public Constants

/** Candidates in a batch when no limit is given. */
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

// $1 survey, $2 include pending, $3 limit, $4 offset, $5 include decided. Out: a failed assay, a failed latest meaning verdict, and unless $5 a coinage or any recorded decision.
// Rank: assayed, model-judged, fewest occupancies, most support, fewest parts, cell rank, form, id.
/** One batch of ranked surviving candidates with their evidence. */
export const EXPORT_CANDIDATES_SQL = `
  with evidence as (
    select c.id, c.form,
           c.form_verdict as "formVerdict",
           c.attestation_verdict as "attestationVerdict",
           c.attestation_source as "attestationSource",
           (select count(*) from occupancies o where o.candidate_id = c.id)::int as occupancies,
           (select count(*) from candidate_parts p
              join morpheme_sense_members sm on sm.sense_id = p.sense_id
             where p.candidate_id = c.id)::int as support,
           (select count(*) from candidate_parts p where p.candidate_id = c.id)::int as "partCount",
           coalesce((select json_agg(json_build_object(
                       'definition', s.definition, 'form', coalesce(m.form, a.form),
                       'kind', coalesce(m.kind::text, a.kind::text))
                       order by p.position)
                       from candidate_parts p
                       left join morphemes m on m.id = p.root_id
                       left join affixes a on a.id = p.affix_id
                       left join morpheme_senses s on s.id = p.sense_id
                      where p.candidate_id = c.id), '[]'::json) as parts,
           sc.rank as "cellRank", sc.cell as cell,
           v.verdict as "meaningVerdict", v."model", v.model_version as "modelVersion",
           v.created_at as "meaningAt",
           coalesce(d.decision::text, case when k.id is not null then 'approved' end) as "currentDecision",
           case when d.decision = 'rejected' then null
                else coalesce(k.definition, d.definition) end as "currentDefinition"
      from candidates c
      left join review_decisions d on d.candidate_id = c.id
      left join coinages k on k.candidate_id = c.id
      left join semantic_cells sc on sc.candidate_id = c.id
      left join lateral (
        select mv.verdict, mv."model", mv.model_version, mv.created_at
          from model_verdicts mv
         where mv.candidate_id = c.id and mv.assay = 'meaning'
         order by mv.created_at desc, mv.id desc
         limit 1) v on true
     where c.survey_id = $1
       and (c.form_verdict = 'passed' or ($2 and c.form_verdict is null))
       and (c.attestation_verdict = 'passed' or ($2 and c.attestation_verdict is null))
       and (v.verdict is null or v.verdict = 'passed')
       and ($5 or (k.id is null and d.id is null)))
  select e.*, count(*) over()::int as total
    from evidence e
   order by (e."formVerdict" is null or e."attestationVerdict" is null),
            (e."meaningVerdict" is null),
            e.occupancies, e.support desc, e."partCount", e."cellRank", e.form, e.id
   limit $3 offset $4`;

/** A survey that does not exist cannot be exported. */
export class SurveyNotFoundError extends Error {
  constructor(surveyId: string) {
    super(`Survey ${surveyId} does not exist.`);
    this.name = "SurveyNotFoundError";
  }
}
