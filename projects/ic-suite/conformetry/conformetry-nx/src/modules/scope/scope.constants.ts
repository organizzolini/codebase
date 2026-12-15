// 🔐 Private Constants

// 🔑 Public Constants

/** Group pattern naming the project directory itself, not a subpath. */
export const PROJECT_ROOT_PATTERN = ".";

/** A path segment holding a glob metacharacter, an extglob opener such as `+(` included. */
export const GLOB_SEGMENT_PATTERN = /[*?[]|[!+@]\(/u;
