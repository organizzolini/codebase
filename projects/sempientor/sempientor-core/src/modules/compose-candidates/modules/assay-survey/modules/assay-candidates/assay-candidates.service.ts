import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  ASSAY_COLUMNS,
  BATCH_SIZE,
  FORM_VERDICTS_SQL,
  narrowCandidatesInputSchema,
  recordVerdictsInputSchema,
  surveyIdSchema,
} from "./assay-candidates.constants";

import type {
  NarrowCandidatesInput,
  NarrowedCandidate,
  RecordVerdictsInput,
} from "./assay-candidates.types";

/**
 * Records the verdicts of deterministic assays as attributes of the candidate
 * and narrows candidates by them. A candidate that fails is kept, and null
 * means the assay has not run. Recording the same verdict again changes nothing.
 */
@Injectable()
export class AssayCandidatesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Records form blocking for a survey from its occupancies; returns candidates changed. */
  async assayFormBlocking(surveyId: string): Promise<number> {
    const [, changed] = await this.dataSource.query<[unknown, number]>(
      FORM_VERDICTS_SQL,
      [surveyIdSchema.parse(surveyId)],
    );

    return changed;
  }

  /** The survey's candidates whose verdicts match, in form order; pending means not yet assayed. */
  async narrowCandidates(
    input: NarrowCandidatesInput,
  ): Promise<NarrowedCandidate[]> {
    const { attestation, form, limit, surveyId } =
      narrowCandidatesInputSchema.parse(input);
    const parameters: unknown[] = [surveyId];
    const conditions = ["survey_id = $1"];

    for (const [assay, wanted] of [
      ["form", form],
      ["attestation", attestation],
    ] as const) {
      if (wanted === undefined) {
        continue;
      }

      const column = ASSAY_COLUMNS[assay];

      if (wanted === "pending") {
        conditions.push(`${column} is null`);
      } else {
        parameters.push(wanted);
        conditions.push(`${column} = $${parameters.length}::assay_verdict`);
      }
    }

    parameters.push(limit);

    return this.dataSource.query<NarrowedCandidate[]>(
      `select id, form from candidates where ${conditions.join(" and ")}
        order by form limit $${parameters.length}`,
      parameters,
    );
  }

  /** Records attestation verdicts, form blocking having its own writer; returns candidates changed. */
  async recordVerdicts(input: RecordVerdictsInput): Promise<number> {
    const { assay, verdicts } = recordVerdictsInputSchema.parse(input);
    const column = ASSAY_COLUMNS[assay];
    let changed = 0;

    for (let start = 0; start < verdicts.length; start += BATCH_SIZE) {
      const batch = verdicts.slice(start, start + BATCH_SIZE);
      const [, count] = await this.dataSource.query<[unknown, number]>(
        `update candidates c
            set ${column} = v.verdict::assay_verdict,
                attestation_source = v.source::attestation_source,
                updated_at = now()
           from unnest($1::uuid[], $2::text[], $3::text[]) as v(id, verdict, source)
          where c.id = v.id
            and (c.${column} is distinct from v.verdict::assay_verdict
              or c.attestation_source is distinct from v.source::attestation_source)`,
        [
          batch.map(({ candidateId }) => candidateId),
          batch.map(({ verdict }) => verdict),
          batch.map(({ source }) => source),
        ],
      );

      changed += count;
    }

    return changed;
  }
}
