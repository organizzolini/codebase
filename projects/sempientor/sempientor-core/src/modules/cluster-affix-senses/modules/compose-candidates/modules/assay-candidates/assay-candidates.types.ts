// 🏷️ Types

import type {
  narrowCandidatesInputSchema,
  recordVerdictsInputSchema,
} from "./assay-candidates.constants";
import type { z } from "zod";

/** What a narrowing query asks. */
export type NarrowCandidatesInput = z.input<typeof narrowCandidatesInputSchema>;

/** A candidate a narrowing query kept. */
export interface NarrowedCandidate {
  readonly form: string;
  readonly id: string;
}

/** Verdicts to record for one assay. */
export type RecordVerdictsInput = z.input<typeof recordVerdictsInputSchema>;
