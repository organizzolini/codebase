import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

// Not `mergeable_state`: the workflow's token reads `blocked` there on a pull
// request that a person's token can merge.
/** Reads what decides one pull request's status. */
export const PULL_REQUEST_MERGEABILITY_QUERY =
  '{body: (.body // ""), closedAt: .closed_at, draft, mergeable, merged, sha: .head.sha, state}';

export const pullRequestMergeabilitySchema = z.object({
  body: z.string(),
  closedAt: z.iso.datetime().nullable(),
  draft: z.boolean(),
  mergeable: z.boolean().nullable(),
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
export const MERGEABILITY_ATTEMPTS = 13;

/** How long to wait between looks. */
export const MERGEABILITY_INTERVAL_MILLISECONDS = 10_000;
