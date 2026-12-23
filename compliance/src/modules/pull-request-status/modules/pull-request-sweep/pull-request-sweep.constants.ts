import { z } from "zod";

import {
  IN_PROGRESS_STATUS,
  IN_REVIEW_STATUS,
} from "../../pull-request-status.constants";

// 🔐 Private Constants

// Forks are left out, since their authors may not move issues.
const SWEPT_PULL_REQUEST_QUERY =
  '.[] | select(.head.repo.full_name == .base.repo.full_name) | {body: (.body // ""), closedAt: .closed_at, merged: (.merged_at != null), number}';

// 🔑 Public Constants

/** Reads every open pull request, one per line. */
export const OPEN_PULL_REQUESTS_ARGUMENTS: readonly string[] = [
  "--paginate",
  "repos/{owner}/{repo}/pulls?state=open&per_page=100",
  "--jq",
  SWEPT_PULL_REQUEST_QUERY,
];

/** Reads the closed pull requests touched last, one per line. */
export const CLOSED_PULL_REQUESTS_ARGUMENTS: readonly string[] = [
  "repos/{owner}/{repo}/pulls?state=closed&sort=updated&direction=desc&per_page=100",
  "--jq",
  SWEPT_PULL_REQUEST_QUERY,
];

/** Reads when an issue's status changed, one time per line. */
export const STATUS_CHANGES_QUERY =
  '.[] | select(.event == "project_v2_item_status_changed") | {changedAt: .created_at}';

/** Reads one issue's status. */
export const ISSUE_STATUS_QUERY = "{status: .status.name}";

/** How long a closed pull request is still swept, in milliseconds. */
export const CLOSED_AGE_LIMIT_MILLISECONDS = 24 * 60 * 60 * 1000;

/** The statuses an open pull request gives, which its closing undoes. */
export const STARTED_STATUSES: ReadonlySet<null | string> = new Set([
  IN_PROGRESS_STATUS,
  IN_REVIEW_STATUS,
]);

export const sweptPullRequestSchema = z.object({
  body: z.string(),
  closedAt: z.iso.datetime().nullable(),
  merged: z.boolean(),
  number: z.number().int().positive(),
});

export const statusChangeSchema = z.object({ changedAt: z.iso.datetime() });

export const issueStatusSchema = z.object({ status: z.string().nullable() });
