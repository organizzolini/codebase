import type { sweptPullRequestSchema } from "./pull-request-sweep.constants";
import type { z } from "zod";

// 🏷️ Types

/** The issues a closing left behind, and the reads that failed. */
export interface LeftBehindIssues {
  readonly failures: readonly string[];
  readonly issues: readonly number[];
}

/** One pull request, as a listing describes it. */
export type SweptPullRequest = z.infer<typeof sweptPullRequestSchema>;
