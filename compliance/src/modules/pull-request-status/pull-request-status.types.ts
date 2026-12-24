import type {
  IN_PROGRESS_STATUS,
  IN_REVIEW_STATUS,
  TODO_STATUS,
} from "./pull-request-status.constants";

// 🏷️ Types

/** A status this command gives. */
export type PullRequestStatus =
  | typeof IN_PROGRESS_STATUS
  | typeof IN_REVIEW_STATUS
  | typeof TODO_STATUS;

/** What one pull request's issues are due. */
export interface PullRequestStatusPlan {
  readonly failures: readonly string[];
  readonly issues: readonly number[];
  readonly lines: readonly string[];
  /** Undefined when nothing should be set. */
  readonly status: PullRequestStatus | undefined;
}

/** The pull requests to act on, and whether to move issues. */
export interface PullRequestStatusTargets {
  readonly numbers: readonly number[];
  readonly writable: boolean;
}
