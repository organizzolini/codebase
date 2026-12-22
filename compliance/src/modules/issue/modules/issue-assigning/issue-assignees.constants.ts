import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The account that owns unassigned issues in this repository. */
export const DEFAULT_ISSUE_ASSIGNEE = "JimmyPaolini";

/** The shape returned by the paginated, reduced issue query. */
export const openIssueSummariesSchema = z.array(
  z.object({
    assignees: z.array(z.object({ login: z.string() })),
    number: z.number().int().positive(),
    pull_request: z.unknown().nullable().optional(),
  }),
);
