import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Candidates updated per statement. */
export const BATCH_SIZE = 1000;

/** Candidates a narrowing query returns when no limit is given. */
export const DEFAULT_NARROW_LIMIT = 1000;

/** The candidate column each deterministic assay records its verdict in. */
export const ASSAY_COLUMNS = {
  attestation: "attestation_verdict",
  form: "form_verdict",
} as const;

/** A verdict a deterministic assay may record. */
export const verdictSchema = z.enum(["failed", "passed"]);

/** Attestation verdicts to record, each candidate at most once. */
export const recordVerdictsInputSchema = z.strictObject({
  assay: z.literal("attestation"),
  verdicts: z
    .array(z.strictObject({ candidateId: z.uuid(), verdict: verdictSchema }))
    .refine(
      (verdicts) =>
        new Set(verdicts.map(({ candidateId }) => candidateId)).size ===
        verdicts.length,
      { message: "A candidate may appear once per batch" },
    ),
});

/** The survey whose form blocking is recorded. */
export const surveyIdSchema = z.uuid();

/** What a narrowing query asks; an omitted assay is not filtered. */
export const narrowCandidatesInputSchema = z.strictObject({
  attestation: z.enum(["failed", "passed", "pending"]).optional(),
  form: z.enum(["failed", "passed", "pending"]).optional(),
  limit: z.number().int().min(1).default(DEFAULT_NARROW_LIMIT),
  surveyId: z.uuid(),
});

// $1 is the survey. A candidate fails form blocking when an occupancy links an attested word to it.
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
