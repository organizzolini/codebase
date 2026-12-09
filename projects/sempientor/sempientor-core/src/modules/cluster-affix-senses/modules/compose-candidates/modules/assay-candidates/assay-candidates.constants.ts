import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Candidates updated per statement. */
export const BATCH_SIZE = 1000;

/** The candidate column each deterministic assay records its verdict in. */
export const ASSAY_COLUMNS = {
  attestation: "attestation_verdict",
  form: "form_verdict",
} as const;

/** The deterministic assays, by name. */
export const assaySchema = z.enum(["attestation", "form"]);

/** A verdict a deterministic assay may record. */
export const verdictSchema = z.enum(["failed", "passed"]);

/** One candidate's verdict from one assay. */
export const recordVerdictsInputSchema = z.strictObject({
  assay: assaySchema,
  verdicts: z.array(
    z.strictObject({ candidateId: z.uuid(), verdict: verdictSchema }),
  ),
});

/** What a narrowing query asks; an omitted assay is not filtered. */
export const narrowCandidatesInputSchema = z.strictObject({
  attestation: z.enum(["failed", "passed", "pending"]).optional(),
  form: z.enum(["failed", "passed", "pending"]).optional(),
  limit: z.number().int().min(1).default(1000),
  surveyId: z.uuid(),
});

// $1 is the survey; a candidate is occupied when an attested word spells it.
/** Records form blocking for every candidate of the survey. */
export const FORM_VERDICTS_SQL = `
  update candidates c
     set form_verdict = case
           when exists (select 1 from occupancies o where o.candidate_id = c.id)
           then 'failed'::assay_verdict else 'passed'::assay_verdict end,
         updated_at = now()
   where c.survey_id = $1
     and c.form_verdict is distinct from case
           when exists (select 1 from occupancies o where o.candidate_id = c.id)
           then 'failed'::assay_verdict else 'passed'::assay_verdict end`;
