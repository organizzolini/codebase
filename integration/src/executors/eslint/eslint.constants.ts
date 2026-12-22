// 🔐 Private Constants

// 🔑 Public Constants

/** Default directory under the workspace root holding ESLint's cache files. */
export const DEFAULT_CACHE_LOCATION = ".eslintcache/";

/** Default ESLint configuration path relative to each project's root. */
export const DEFAULT_CONFIGURATION = "configuration/eslint.config.ts";

/** ESLint's binary in the workspace `node_modules`, used for single and `--fix` runs. */
export const ESLINT_BINARY = "node_modules/.bin/eslint";

/** Memory budget per worker (in GiB): its heap limit and some room. */
export const GIGABYTES_PER_WORKER = 4;

/** Heap limit per worker (in MiB); the largest project needs 2.5 GiB. */
export const WORKER_HEAP_MEGABYTES = 3072;

/** Upper bound on concurrent persistent ESLint workers in one batch. */
export const MAXIMUM_WORKERS = 6;

/** Lower bound on concurrent persistent ESLint workers when tasks batch. */
export const MINIMUM_WORKERS = 2;

/** Large React or CLI roots scheduled first to avoid a long tail. */
export const HEAVY_ROOT_PATTERNS = [
  "caelundas-web",
  "lexico-web",
  "meanderaw-web",
  "caelundas-cli",
  "lexico-cli",
  "meanderaw-cli",
  "lexico-api",
  "caelundas-api",
  "persistence",
  "affirmancy-db",
] as const;
