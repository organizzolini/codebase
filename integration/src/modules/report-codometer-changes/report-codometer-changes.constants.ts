// 🔐 Private Constants

// 🔑 Public Constants

/** Run by `node`: `nx run` puts arguments in a shell. */
export const CHANGES_CLI =
  "projects/ic-suite/codometer/codometer-cli/src/codometer-cli.main.ts";

/** What `codometer-cli`'s `start` target sets for `node`. */
export const CHANGES_ENVIRONMENT = {
  SWC_NODE_PROJECT:
    "projects/ic-suite/codometer/codometer-cli/configuration/tsconfig.json",
};

/** The configuration that declares what a change lists. */
export const CHANGES_CONFIGURATION =
  "configuration/ic-suite/codometer.config.ts";

/** GitHub's limit on a pull request's description. */
export const MAXIMUM_BODY_CHARACTERS = 65_536;

/** Held back for edits made to the description while the job runs. */
export const RESERVED_CHARACTERS = 1000;

/** Succeeds only where `HEAD` is a merge. */
export const MERGE_CHECK_COMMAND = [
  "git",
  "rev-parse",
  "--verify",
  "--quiet",
  "HEAD^2",
] as const;

/** The file `codometer changes` writes, and then the body to save. */
export const BODY_FILE_NAME = ".pull-request-body.md";

/** The block `codometer changes` writes, between the markers it uses. */
export const CHANGES_PATTERN =
  /^<!-- codometer-changes:start -->$[\s\S]*?^<!-- codometer-changes:end -->$/mu;

export const PULL_REQUEST_UNSET_MESSAGE =
  "❌ PULL_REQUEST is unset; name the pull request to report on";

export const NOT_A_MERGE_MESSAGE =
  "❌ HEAD is not a merge commit, so its first parent is not the base to compare the pull request with";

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

/** The most the section may hold beside the rest of the description. */
export const maximumSectionCharacters = (body: string): number =>
  Math.max(
    1,
    MAXIMUM_BODY_CHARACTERS -
      body.replace(CHANGES_PATTERN, "").length -
      RESERVED_CHARACTERS,
  );
