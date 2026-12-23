import type {
  IN_PROGRESS_STATUS,
  IN_REVIEW_STATUS,
  TODO_STATUS,
} from "./pull-request-status.constants";

// 🏷️ Types

/** One issue to move, and why. */
export interface IssueMove {
  readonly issue: number;
  /** Why, to follow "since". */
  readonly reason: string;
  readonly status: PullRequestStatus;
}

/** A status this command gives. */
export type PullRequestStatus =
  | typeof IN_PROGRESS_STATUS
  | typeof IN_REVIEW_STATUS
  | typeof TODO_STATUS;

/** What one run says, could not read, and has yet to move. */
export interface PullRequestStatusPlan {
  readonly failures: readonly string[];
  readonly lines: readonly string[];
  readonly moves: readonly IssueMove[];
}
