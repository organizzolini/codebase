// 🏷️ Types

import type {
  latestVerdictsInputSchema,
  pendingCandidatesInputSchema,
  recordVerdictsInputSchema,
} from "./model-verdicts.constants";
import type { z } from "zod";

/** A candidate's newest verdict and the model that gave it. */
export interface LatestVerdict {
  readonly candidateId: string;
  readonly createdAt: Date;
  readonly model: string;
  readonly modelVersion: string;
  readonly verdict: "failed" | "passed";
}

/** Which candidates' latest verdicts are wanted. */
export type LatestVerdictsInput = z.input<typeof latestVerdictsInputSchema>;

/** A candidate still awaiting a verdict. */
export interface PendingCandidate {
  readonly form: string;
  readonly id: string;

  /** Its place in the stated order among every candidate both assays passed. */
  readonly place: number;
}

/** What a pending query asks. */
export type PendingCandidatesInput = z.input<
  typeof pendingCandidatesInputSchema
>;

/** A model's judgments to record. */
export type RecordVerdictsInput = z.input<typeof recordVerdictsInputSchema>;
