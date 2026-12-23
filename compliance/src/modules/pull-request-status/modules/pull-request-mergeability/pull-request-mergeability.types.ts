import type { PullRequestStatus } from "../../pull-request-status.types";
import type { pullRequestMergeabilitySchema } from "./pull-request-mergeability.constants";
import type { z } from "zod";

// 🏷️ Types

/** What the checks say together. */
export type ChecksVerdict = "failed" | "passed" | "pending";

/** The pull requests with a conflict, and the reads that failed. */
export interface ConflictingPullRequests {
  readonly conflicting: ReadonlySet<number>;
  readonly failures: readonly string[];
  /** Those GitHub has not worked out. */
  readonly unknown: readonly number[];
}

/** A verdict, and whether another look could change it. */
export interface MergeabilityVerdict {
  readonly reason: string;
  readonly settled: boolean;
  readonly status: PullRequestStatus | undefined;
}

/** The status a pull request has earned. */
export interface PullRequestMergeability {
  readonly body: string;
  /** Why, to follow "since". */
  readonly reason: string;
  /** Undefined when nothing should be set. */
  readonly status: PullRequestStatus | undefined;
}

/** One pull request, as GitHub describes it now. */
export type PullRequestSnapshot = z.infer<typeof pullRequestMergeabilitySchema>;
