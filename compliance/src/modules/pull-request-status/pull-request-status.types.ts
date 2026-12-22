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
