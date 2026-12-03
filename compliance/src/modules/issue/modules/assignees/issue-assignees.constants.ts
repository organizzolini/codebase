import { z } from "zod";

// 🔏 Private Constants

// 🌎 Public Constants

/** The account that owns unassigned issues in this repository. */
export const DEFAULT_ISSUE_ASSIGNEE = "JimmyPaolini";

/** The open issue pages with only fields needed by the assignment sweep. */
export const OPEN_ISSUES_ENDPOINT =
  "repos/{owner}/{repo}/issues?state=open&per_page=100";

export const OPEN_ISSUES_QUERY = "map({number, pull_request, assignees})";

/** The shape returned by the paginated, reduced issue query. */
export const openIssueSummariesSchema = z.array(
  z.object({
    assignees: z.array(z.object({ login: z.string() })),
    number: z.number().int().positive(),
    pull_request: z.unknown().nullable().optional(),
  }),
);
