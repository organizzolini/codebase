import { z } from "zod";

// 🔐 Private Constants

/** The fields of an issue that place it in the tree. */
const ISSUE_NODE_FIELDS =
  "{number, parent: .parent_issue_url, reason: .state_reason, repository: .repository_url, state, status: .status.name}";

// 🔑 Public Constants

/** Reads one issue as a node. */
export const ISSUE_NODE_QUERY = ISSUE_NODE_FIELDS;

/** Reads a page of issues as one node per line, pull requests aside. */
export const ISSUE_NODES_QUERY = `.[] | select(.pull_request == null) | ${ISSUE_NODE_FIELDS}`;

/** The status of an issue being worked on. */
export const STARTED_STATUS = "In progress";

/** The statuses an ancestor leaves when work beneath it starts. */
export const WAITING_STATUSES: ReadonlySet<null | string> = new Set([
  "Backlog",
  "Draft",
  "Todo",
]);

/** The close reason children share with a finished parent. */
export const COMPLETED_REASON = "completed";

/** The close reason of children whose parent closed any other way. */
export const NOT_PLANNED_REASON = "not_planned";

export const issueNodeSchema = z.object({
  number: z.number().int().positive(),
  parent: z.string().nullable(),
  reason: z.string().nullable(),
  repository: z.string(),
  state: z.string(),
  status: z.string().nullable(),
});
