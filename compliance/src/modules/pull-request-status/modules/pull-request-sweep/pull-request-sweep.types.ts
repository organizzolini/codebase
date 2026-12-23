import type { PullRequestStatusPlan } from "../../pull-request-status.types";
import type { sweptPullRequestSchema } from "./pull-request-sweep.constants";
import type { z } from "zod";

// 🏷️ Types

/** The latest unmerged closing of a pull request that closes an issue. */
export interface PullRequestClosing {
  readonly closedAt: number;
  readonly issue: number;
  readonly pullRequest: number;
}

/** The issues to move, and what could not be read. */
export type SweepPlan = Pick<PullRequestStatusPlan, "failures" | "moves">;

/** One pull request, as a listing describes it. */
export type SweptPullRequest = z.infer<typeof sweptPullRequestSchema>;
