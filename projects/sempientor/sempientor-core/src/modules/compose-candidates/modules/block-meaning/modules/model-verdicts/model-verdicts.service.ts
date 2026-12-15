import { createHash } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  INSERT_VERDICTS_SQL,
  LATEST_VERDICTS_SQL,
  latestVerdictsInputSchema,
  PENDING_CANDIDATES_SQL,
  pendingCandidatesInputSchema,
  recordVerdictsInputSchema,
} from "./model-verdicts.constants";

import type {
  LatestVerdict,
  LatestVerdictsInput,
  PendingCandidate,
  PendingCandidatesInput,
  RecordVerdictsInput,
} from "./model-verdicts.types";

/**
 * Records a model's verdicts on candidates with the model, its version and
 * the time, and reads them back. A new model version adds a record and an
 * identical judgment adds nothing, so the history of what judged what stays.
 */
@Injectable()
export class ModelVerdictsService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The newest verdict per candidate by time then id, across every model and version. */
  async latestVerdicts(input: LatestVerdictsInput): Promise<LatestVerdict[]> {
    const { assay, candidateIds } = latestVerdictsInputSchema.parse(input);

    return this.dataSource.query<LatestVerdict[]>(LATEST_VERDICTS_SQL, [
      assay,
      candidateIds,
    ]);
  }

  /** Candidates both deterministic assays passed that the model, or any model, has not judged. */
  async pendingCandidates(
    input: PendingCandidatesInput,
  ): Promise<PendingCandidate[]> {
    const { assay, limit, model, modelVersion, offset, surveyId, through } =
      pendingCandidatesInputSchema.parse(input);

    return this.dataSource.query<PendingCandidate[]>(PENDING_CANDIDATES_SQL, [
      surveyId,
      assay,
      model ?? null,
      modelVersion ?? null,
      limit,
      offset,
      through ?? null,
    ]);
  }

  /** Records judgments, skipping any already recorded; returns records added, not agreement. */
  async recordVerdicts(input: RecordVerdictsInput): Promise<number> {
    const { assay, judgments, model, modelVersion } =
      recordVerdictsInputSchema.parse(input);
    let added = 0;

    for (let start = 0; start < judgments.length; start += BATCH_SIZE) {
      const batch = judgments.slice(start, start + BATCH_SIZE);
      const rows = await this.dataSource.query<unknown[]>(INSERT_VERDICTS_SQL, [
        assay,
        model,
        modelVersion,
        batch.map(({ candidateId }) => candidateId),
        batch.map(({ input: judged }) =>
          createHash("sha256").update(judged).digest("base64url"),
        ),
        batch.map(({ verdict }) => verdict),
      ]);

      added += rows.length;
    }

    return added;
  }
}
