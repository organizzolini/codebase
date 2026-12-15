import { z } from "zod";

// 🔐 Private Constants

/** A uuid, which the database stores as the key of a row. */
const idSchema = z.uuid();

// 🔑 Public Constants

/** A review file's text, as exported and marked up. */
export const importReviewInputSchema = z.strictObject({
  text: z.string(),
});

/** The decisions a person may mark a candidate with. */
export const DECISIONS = ["approved", "pending", "rejected"] as const;

/** Whether a string is a uuid. */
export const isUuid = (value: string): boolean =>
  idSchema.safeParse(value).success;

/** The first line of a review file, naming its format. */
export const HEADER_PATTERN = /^# Candidate review \((.*)\)$/;

/** A Decision or Candidate line, which after the Definition is misplaced. */
export const STRAY_KEY_PATTERN = /^- (?:Decision|Candidate):/i;

/** The misplaced keys by their lower-case spelling, as the file spells them. */
export const STRAY_KEYS: ReadonlyMap<string, string> = new Map([
  ["candidate", "Candidate"],
  ["decision", "Decision"],
]);

/** A section's heading, `## <rank>. <form>`. */
export const HEADING_PATTERN = /^## \d+\. (\S.*)$/;

/** Why the row before a non-candidate section is rejected. */
export const CUT_MESSAGE =
  "its Definition may have been cut short by the next section, which is not a candidate section; a Definition line may not start with two number signs and a space";

// $1 candidate. Its survey, any decision, and any coinage, with their definitions.
/** A candidate with its survey, decision, coinage and cell flag. */
export const READ_TARGET_SQL = `
  select c.id, c.form, c.survey_id as "surveyId",
         d.decision, d.definition as "decisionDefinition",
         k.definition as "coinageDefinition",
         exists (select 1 from semantic_cells s where s.candidate_id = c.id) as "isCell"
    from candidates c
    left join review_decisions d on d.candidate_id = c.id
    left join coinages k on k.candidate_id = c.id
   where c.id = $1`;

// $1 candidate, $2 decision, $3 definition. No row returns when the stored decision already matches.
/** Records a decision, or updates a different one; says whether it inserted. */
export const UPSERT_DECISION_SQL = `
  insert into review_decisions (candidate_id, decision, definition)
  values ($1, $2, $3)
  on conflict on constraint review_decisions_candidate
  do update set decision = excluded.decision, definition = excluded.definition,
                updated_at = now()
   where review_decisions.decision is distinct from excluded.decision
      or review_decisions.definition is distinct from excluded.definition
  returning (xmax = 0) as inserted`;

/** A file that is not a review file this version reads. */
export class ReviewFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReviewFormatError";
  }
}

/** A row that cannot be imported, which the summary reports instead of aborting. */
export class ReviewRowError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReviewRowError";
  }
}
