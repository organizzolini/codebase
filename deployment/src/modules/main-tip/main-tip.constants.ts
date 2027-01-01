// 🔐 Private Constants

// 🔑 Public Constants

/** The branches GitHub keeps for the groups in the merge queue. */
export const MERGE_QUEUE_BRANCHES = "refs/heads/gh-readonly-queue/main/*";

/** How long to wait between looks at the merge queue. */
export const QUEUE_POLL_MILLISECONDS = 30_000;
