import type { PullRequestStatus } from "../../pull-request-status.types";
import type { pullRequestReadinessSchema } from "./pull-request-readiness.constants";
import type { z } from "zod";

// 🏷️ Types

/** What the checks say together. */
export type ChecksVerdict = "failed" | "passed" | "pending";

/** The status a pull request has earned, and where to set it. */
export interface PullRequestReadiness {
  readonly body: string;
  readonly nodeId: string;
  /** Why, to follow "since". */
  readonly reason: string;
  /** Undefined when nothing should be set. */
  readonly status: PullRequestStatus | undefined;
}

/** One pull request, as GitHub describes it now. */
export type PullRequestSnapshot = z.infer<typeof pullRequestReadinessSchema>;

/** A verdict, and whether another look could change it. */
export interface ReadinessVerdict {
  readonly reason: string;
  readonly settled: boolean;
  readonly status: PullRequestStatus | undefined;
}
