// 🔐 Private Constants

/** Writes out what is stored, whatever the line-ending settings. */
const STORED_LINE_ENDINGS = ["-c", "core.autocrlf=false", "-c", "core.eol=lf"];

// 🔑 Public Constants

/** Arguments of `checkout-index`, ahead of its `--prefix`. */
export const CHECKOUT_ARGUMENTS = [
  ...STORED_LINE_ENDINGS,
  "checkout-index",
  "--all",
];

/** `diff-tree` arguments, before the trees; user settings change nothing. */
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

/** Variables that redirect git, which hooks set. */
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

/** Run no user hook or monitor, write no shared index. */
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

/** The age past which a temporary folder is left behind. */
export const LEFTOVER_AGE_MILLISECONDS = 24 * 60 * 60 * 1000;

/** Room for the listing of a very large repository. */
export const MAXIMUM_OUTPUT_BYTES = 1024 * 1024 * 1024;

/** Either platform's, which no folder prefix may hold. */
export const PATH_SEPARATOR = /[/\\]/;

/** The characters `mkdtemp` adds after a prefix. */
export const SCRATCH_SUFFIX_LENGTH = 6;

/** A submodule's mode: a commit, not a file. */
export const SUBMODULE_MODE = "160000";

// 🚨 Errors

/** Raised when a prefix cannot name a folder of the temporary directory. */
export class InvalidPrefixError extends Error {
  constructor(prefix: string) {
    super(
      `"${prefix}" cannot name a temporary folder: a prefix is not empty and holds no path separator.`,
    );
    this.name = "InvalidPrefixError";
  }
}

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
      `"${reference}" names no commit of this repository. Fetch it with \`git fetch origin ${reference.replace(/^origin\//, "")}\`.`,
    );
    this.name = "UnknownRevisionError";
  }
}
