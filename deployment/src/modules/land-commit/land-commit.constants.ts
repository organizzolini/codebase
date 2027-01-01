// 🔐 Private Constants

// 🔑 Public Constants

/** How long to wait between looks at `main`. */
export const LAND_POLL_MILLISECONDS = 30_000;

/** Looks that span an hour, longer than the queue is usually busy. */
export const LAND_POLL_LIMIT = 120;

/** Tells GitHub to start no workflow for a commit. */
export const SKIP_MARKER = "[skip ci]";

/** A release-free commit that starts no workflow, itself included. */
export const LAND_COMMIT_MESSAGE = `chore(documentation): 📝 write the code reports ${SKIP_MARKER}`;

export const NOTHING_MESSAGE = "✅ The reports on main are already current";

export const WAITING_MESSAGE =
  "⏳ Waiting for the merge queue, whose groups a commit on main would restart";

/** Says why nothing more is tried. */
export const OUTCOME_MESSAGES = {
  conflicted:
    "⏭️ A newer merge changed the same files, and its own run writes them instead",
  landed: "🛬 The reports are on main",
} as const;

export const TIMEOUT_MESSAGE = "❌ main was never free of a merge for an hour";
