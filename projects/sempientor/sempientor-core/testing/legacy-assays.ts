import type { DataSource } from "@codebase/sempientor-db";

/** A verdict to write on a candidate. */
export interface CandidateVerdict {
  readonly candidateId: string;
  readonly verdict: "failed" | "passed";
}

/** Writes attestation verdicts on candidates, for readers that still filter on them. */
export async function recordAttestation(
  dataSource: DataSource,
  verdicts: readonly CandidateVerdict[],
): Promise<void> {
  await dataSource.query(
    `update candidates c set attestation_verdict = v.verdict::assay_verdict
       from unnest($1::uuid[], $2::text[]) as v(id, verdict)
      where c.id = v.id`,
    [
      verdicts.map(({ candidateId }) => candidateId),
      verdicts.map(({ verdict }) => verdict),
    ],
  );
}

/** Writes form blocking the way the retired assay did: failed where an occupancy names the candidate. */
export async function recordFormBlocking(
  dataSource: DataSource,
  surveyId: string,
): Promise<void> {
  await dataSource.query(
    `update candidates c
        set form_verdict = case
              when exists (select 1 from occupancies o where o.candidate_id = c.id)
              then 'failed'::assay_verdict else 'passed'::assay_verdict end
      where c.survey_id = $1`,
    [surveyId],
  );
}
