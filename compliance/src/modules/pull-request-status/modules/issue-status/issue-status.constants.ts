import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reads what decides whether an issue's status may be written. */
export const ISSUE_STATUS_QUERY =
  "{pullRequest: (.pull_request != null), state, status: .status.name}";

export const issueStatusSchema = z.object({
  pullRequest: z.boolean(),
  state: z.string(),
  status: z.string().nullable(),
});
