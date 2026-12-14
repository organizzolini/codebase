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

// $1 reading. Its survey, decision and definition.
/** A reading with its survey, decision and definition. */
export const READ_TARGET_SQL = `
  select r.id, r.form, r.survey_id as "surveyId",
         r.review_decision as decision, r.definition
    from coinage_readings r
   where r.id = $1`;

// $1 reading, $2 decision, $3 definition. No row returns when the stored decision and definition already match. The update sits in a CTE so the driver returns its rows.
/** Records a reading's decision and definition, when either differs. */
export const UPDATE_DECISION_SQL = `
  with updated as (
    update coinage_readings
       set review_decision = $2, definition = $3, updated_at = now()
     where id = $1
       and (review_decision is distinct from $2 or definition is distinct from $3)
    returning id)
  select id from updated`;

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
