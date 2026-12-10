import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Judgments inserted per statement. */
export const BATCH_SIZE = 1000;

/** Candidates a pending query returns when no limit is given. */
export const DEFAULT_PENDING_LIMIT = 1000;

/** A probabilistic assay a model can judge. */
export const modelAssaySchema = z.enum(["meaning"]);

/** The model and its version, which only make sense together. */
const modelSchema = z.string().min(1);

/** A model's judgments, each candidate and input once. */
export const recordVerdictsInputSchema = z.strictObject({
  assay: modelAssaySchema,
  judgments: z
    .array(
      z.strictObject({
        candidateId: z.uuid(),
        input: z.string().min(1),
        verdict: z.enum(["failed", "passed"]),
      }),
    )
    // One statement may not insert the same judgment twice: its conflict key is
    // (candidate, input), so a repeat is a caller bug and the batch is refused.
    .refine(
      (judgments) =>
        new Set(
          judgments.map(({ candidateId, input }) => `${candidateId} ${input}`),
        ).size === judgments.length,
      { message: "A candidate may be judged once per input in a batch" },
    ),
  model: modelSchema,
  modelVersion: modelSchema,
});

/** The candidates whose latest verdict is wanted. */
export const latestVerdictsInputSchema = z.strictObject({
  assay: modelAssaySchema,
  candidateIds: z.array(z.uuid()),
});

/** What a pending query asks; model and version go together. */
export const pendingCandidatesInputSchema = z
  .strictObject({
    afterForm: z.string().optional(),
    assay: modelAssaySchema,
    limit: z.number().int().min(1).default(DEFAULT_PENDING_LIMIT),
    model: modelSchema.optional(),
    modelVersion: modelSchema.optional(),
    surveyId: z.uuid(),
  })
  .refine(
    ({ model, modelVersion }) =>
      (model === undefined) === (modelVersion === undefined),
    {
      message: "A model and its version are given together",
    },
  );

// $1 assay, $2 model, $3 version, $4 candidates, $5 judged inputs, $6 verdicts. A repeated judgment is skipped.
/** Inserts judgments, skipping any already recorded. */
export const INSERT_VERDICTS_SQL = `
  insert into model_verdicts (assay, candidate_id, input_hash, "model", model_version, verdict)
  select $1::model_assay, v.candidate_id, v.input_hash, $2, $3, v.verdict::assay_verdict
    from unnest($4::uuid[], $5::text[], $6::text[]) as v(candidate_id, input_hash, verdict)
  on conflict on constraint model_verdicts_judgment do nothing
  returning id`;

// $1 assay, $2 candidates. Ties on time break by id, which is time-ordered.
/** The newest verdict of each candidate. */
export const LATEST_VERDICTS_SQL = `
  select distinct on (candidate_id)
         candidate_id as "candidateId", verdict, "model", model_version as "modelVersion", created_at as "createdAt"
    from model_verdicts
   where assay = $1::model_assay and candidate_id = any($2::uuid[])
   order by candidate_id, created_at desc, id desc`;

// $1 survey, $2 assay, $3 model and $4 version (both null for any model), $5 limit, $6 a form to start after (null for the first). Only candidates both deterministic assays passed.
/** Candidates with no verdict yet from the model, or from any model. */
export const PENDING_CANDIDATES_SQL = `
  select c.id, c.form
    from candidates c
   where c.survey_id = $1
     and ($6::text is null or c.form > $6)
     and c.form_verdict = 'passed'
     and c.attestation_verdict = 'passed'
     and not exists (
       select 1 from model_verdicts m
        where m.candidate_id = c.id and m.assay = $2::model_assay
          and ($3::text is null or (m."model" = $3 and m.model_version = $4)))
   order by c.form
   limit $5`;
