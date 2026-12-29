// 🔐 Private Constants

// 🔑 Public Constants

/** How long to wait between looks at `main`. */
export const LAND_POLL_MILLISECONDS = 30_000;

/** Looks that span an hour, longer than any usual release. */
export const LAND_POLL_LIMIT = 120;

/** Tells GitHub to start no workflow for a commit. */
export const SKIP_MARKER = "[skip ci]";

/** A release-free commit that starts no workflow, itself included. */
export const LAND_COMMIT_MESSAGE = `chore(documentation): 📝 write the code reports ${SKIP_MARKER}`;

export const NOTHING_MESSAGE = "✅ The reports on main are already current";

export const WAITING_MESSAGE =
  "⏳ Waiting for the merge queue and the running release, which a commit on main would restart";

/** Says why nothing more is tried. */
export const OUTCOME_MESSAGES = {
  conflicted:
    "⏭️ A newer merge changed the same files, and its own run writes them instead",
  landed: "🛬 The reports are on main",
  unreleased:
    "⏭️ The release of main's tip failed and can only be run again while it is the tip, so the next merge's run writes the reports",
} as const;

export const TIMEOUT_MESSAGE =
  "❌ main was never free of a merge or a release for an hour";

/** What GitHub calls a run that has not ended. */
export const UNFINISHED_STATUSES = new Set([
  "in_progress",
  "pending",
  "queued",
  "requested",
  "waiting",
]);

/** The deployment runs GitHub holds for a commit, newest first. */
export const deploymentRunsPath = (repository: string, sha: string): string =>
  `repos/${repository}/actions/workflows/continuous-deployment.yml/runs?head_sha=${sha}&per_page=1`;
