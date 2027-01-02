// 🔐 Private Constants

// 🔑 Public Constants

/** Holds the release commits `main` does not have yet, oldest first. */
export const PENDING_REFERENCE = "refs/releases/pending";

/** How every release commit's message starts, and no other's. */
export const RELEASE_COMMIT_PREFIX = "chore(release): 🔖 tag ";

/** A commit's side, what moving it leaves the same, and its hash. */
export const RELEASE_COMMIT_FORMAT = "%m%x09%at %s%x09%H";

/** Seconds a release commit waits for a busy merge queue: 32 minutes. */
export const LANDING_DELAY_SECONDS = 1920;

/** Failures in a row before one fails the step. */
export const FAILURE_LIMIT = 5;

/** Looks in all, leaving some for pushes that lose to a merge. */
export const LOOK_LIMIT = 74;

export const LANDED_MESSAGE = "🛬 The release commit is on main";

export const LANDED_ALREADY_MESSAGE =
  "✅ Every release commit is on main already";

export const HANDED_OVER_MESSAGE =
  "⏭️ The merge queue is busy, so the release already waiting lands this one's commit with its own";

export const WAITING_MESSAGE =
  "⏳ Waiting for the merge queue, whose groups a release commit would restart";

export const TIMEOUT_MESSAGE =
  "❌ main kept moving while the release commit tried to land; the next release lands it";

/** The latest deployment runs for merges, newest first. */
export const deploymentRunsPath = (repository: string): string =>
  `repos/${repository}/actions/workflows/continuous-deployment.yml/runs?branch=main&per_page=30`;

/** Counts unfinished runs after this one that make a release. */
export const waitingReleasesFilter = (runNumber: string): string =>
  `[.workflow_runs[] | select(.run_number > ${runNumber} and .status != "completed" and (.head_commit.message | startswith("${RELEASE_COMMIT_PREFIX}") | not))] | length`;

/** Says that a later merge was released first. */
export const releasedLaterMessage = (merged: string, later: string): string =>
  `❌ ${later} was released already and holds ${merged}, so this run has nothing to release`;

/** Says which files keep a release commit off a commit. */
export const conflictMessage = (destination: string, files: string): string =>
  `❌ The release commits do not apply to ${destination}: ${files || "see git's output above"}`;
