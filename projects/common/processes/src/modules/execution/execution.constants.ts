// 🔐 Private Constants

// 🔑 Public Constants

/** Exit code of a process that never started or did not exit. */
export const ABNORMAL_EXIT_STATUS = 1;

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

/** Enough for `git diff --name-only` over a very large change set. */
export const MAXIMUM_CAPTURED_BYTES = 64 * 1024 * 1024;
