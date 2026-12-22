// 🔐 Private Constants

// 🔑 Public Constants

/** The file `codometer changes` writes, and then the body to save. */
export const BODY_FILE_NAME = ".pull-request-body.md";

/** The block `codometer changes` writes, between the markers it uses. */
export const CHANGES_PATTERN =
  /^<!-- codometer-changes:start -->$[\s\S]*?^<!-- codometer-changes:end -->$/mu;

export const PULL_REQUEST_UNSET_MESSAGE =
  "❌ PULL_REQUEST is unset; name the pull request to report on";

export const NO_BASELINE_MESSAGE =
  "ℹ️ No codometer baseline from main to compare against yet.";

/** Reports a failed baseline fetch; the report goes on without. */
export const baselineSkippedMessage = (reason: string): string =>
  `::warning::Reporting without a codometer baseline: ${reason}`;

/** Reports which run the baseline came from. */
export const baselineFoundMessage = (url: string): string =>
  `📥 Comparing against the codometer baseline of ${url}`;

/** Reports a step of the report that failed, and what it printed. */
export const failedMessage = (step: string, reason: string): string =>
  `❌ ${step} failed${reason === "" ? "" : `: ${reason}`}`;
