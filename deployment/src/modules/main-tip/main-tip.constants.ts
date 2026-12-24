// 🔐 Private Constants

// 🔑 Public Constants

/** The branches GitHub keeps for the groups in the merge queue. */
export const MERGE_QUEUE_BRANCHES = "refs/heads/gh-readonly-queue/main/*";

/** How long to wait between looks at the merge queue. */
export const QUEUE_POLL_MILLISECONDS = 30_000;

/** Looks that span 32 minutes, after which the ruleset drops a group. */
export const QUEUE_POLL_LIMIT = 64;

/** Says why the release is waiting. */
export const WAITING_MESSAGE =
  "⏳ Waiting for the merge queue, whose groups a release commit would restart";

/** The line that sets `RELEASE_SUPERSEDED` for every later step of the job. */
export const SUPERSEDED_LINE = "RELEASE_SUPERSEDED=true\n";

/** Says why the run is stepping aside. */
export const superseded = (base: string, tip: string): string =>
  `⏭️ main moved from ${base} to ${tip} during this run, whose release the newer run makes instead`;
