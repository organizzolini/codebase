// 🔐 Private Constants

/** Tells git to write out what is stored, whatever the person's line endings. */
const STORED_LINE_ENDINGS = ["-c", "core.autocrlf=false", "-c", "core.eol=lf"];

// 🔑 Public Constants

/** Arguments of `checkout-index`, ahead of its `--prefix`. */
export const CHECKOUT_ARGUMENTS = [
  ...STORED_LINE_ENDINGS,
  "checkout-index",
  "--all",
];

/** Arguments of `diff-tree`, ahead of the two trees. No user setting changes its answer. */
export const DIFF_ARGUMENTS = [
  "-c",
  "core.attributesFile=/dev/null",
  "diff-tree",
  "-r",
  "-M",
  "-l0",
  "-z",
  "--raw",
  "--numstat",
  "--diff-algorithm=myers",
  "--ignore-submodules=none",
  "--no-ext-diff",
  "--no-textconv",
];

/**
 * Variables that point git at a repository or index. Git sets them inside hooks, where they would override the folder asked about.
 */
export const GIT_LOCATION_VARIABLES = new Set([
  "GIT_ALTERNATE_OBJECT_DIRECTORIES",
  "GIT_ATTR_SOURCE",
  "GIT_COMMON_DIR",
  "GIT_DIR",
  "GIT_GRAFT_FILE",
  "GIT_IMPLICIT_WORK_TREE",
  "GIT_INDEX_FILE",
  "GIT_NAMESPACE",
  "GIT_OBJECT_DIRECTORY",
  "GIT_PREFIX",
  "GIT_SHALLOW_FILE",
  "GIT_WORK_TREE",
]);

/**
 * Settings of every command: run no hook or monitor of the person's, write no shared index into their repository, and refuse no line ending.
 */
export const GIT_SETTINGS = [
  "-c",
  "core.fsmonitor=false",
  "-c",
  "core.hooksPath=/dev/null",
  "-c",
  "core.safecrlf=false",
  "-c",
  "core.splitIndex=false",
];

/** How old a temporary folder must be before it counts as left behind. */
export const LEFTOVER_AGE_MILLISECONDS = 24 * 60 * 60 * 1000;

/** Room for the listing of a very large repository. */
export const MAXIMUM_OUTPUT_BYTES = 1024 * 1024 * 1024;

/** What every temporary folder of this tool is named from. */
export const SCRATCH_PREFIX = "codometer-changes-";

/** The mode of a submodule, which is a commit and not a file. */
export const SUBMODULE_MODE = "160000";

// 🚨 Errors

/** Raised when two commits have no history in common, as in a shallow clone. */
export class NoSharedCommitError extends Error {
  constructor(base: string, head: string) {
    super(
      `"${base}" and "${head}" share no commit. A shallow clone lacks the history: run \`git fetch --unshallow\`.`,
    );
    this.name = "NoSharedCommitError";
  }
}

/** Raised when a folder is not inside a git working tree. */
export class NotARepositoryError extends Error {
  constructor(directory: string, cause: Error) {
    super(`${directory} is not inside a git repository.`, { cause });
    this.name = "NotARepositoryError";
  }
}

/** Raised when a ref names no commit of the repository. */
export class UnknownRevisionError extends Error {
  constructor(reference: string) {
    super(
      `"${reference}" names no commit of this repository. Fetch it with \`git fetch origin ${reference}\`.`,
    );
    this.name = "UnknownRevisionError";
  }
}
