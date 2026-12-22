import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Reads what decides one pull request's status. */
export const PULL_REQUEST_READINESS_QUERY =
  '{body: (.body // ""), draft, mergeableState: .mergeable_state, merged, sha: .head.sha, state}';

export const pullRequestReadinessSchema = z.object({
  body: z.string(),
  draft: z.boolean(),
  mergeableState: z.string(),
  merged: z.boolean(),
  sha: z.string(),
  state: z.string(),
});

export const checkRunPagesSchema = z.array(
  z.object({
    check_runs: z.array(
      z.object({
        conclusion: z.string().nullable(),
        id: z.number(),
        name: z.string(),
      }),
    ),
  }),
);

/** The state while a rule, such as a required check, is unmet. */
export const BLOCKED_MERGEABLE_STATE = "blocked";

/** The state while GitHub is still working out the answer. */
export const UNKNOWN_MERGEABLE_STATE = "unknown";

// `unstable` means an optional check failed or is running, as this job always
// is, so the checks are read too.
/** The states GitHub would merge from. */
export const MERGEABLE_STATES: ReadonlySet<string> = new Set([
  "clean",
  "has_hooks",
  "unstable",
]);

/** The conclusions that do not count against a pull request. */
export const PASSING_CONCLUSIONS: ReadonlySet<string> = new Set([
  "neutral",
  "skipped",
  "success",
]);

/** The job that runs this, which cannot wait for itself. */
export const STATUS_CHECK_NAME = "🚥 Status";

// Codecov has finished up to 90 seconds after the last test job.
/** How many times to look while the answer is still settling. */
export const READINESS_ATTEMPTS = 13;

/** How long to wait between looks. */
export const READINESS_INTERVAL_MILLISECONDS = 10_000;
