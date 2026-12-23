import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Default directory under the workspace root holding per-file lint results. */
export const DEFAULT_CACHE_LOCATION = ".eslintcache/";

/** Where Nx keeps each cached task's outputs, by task hash. */
export const NX_CACHE_DIRECTORY = ".nx/cache";

/** Raise this when a fingerprint starts to mean something else. */
export const FINGERPRINT_VERSION = "1";

/** The TypeScript configuration a project is linted with, in its root. */
export const PROJECT_TSCONFIG = "configuration/tsconfig.json";

/** Rules read this file, but nothing imports it. */
export const STRUCTURE_FILE = "configuration/lint/codebase-structure.json";

/** Files whose lint result may be reused. */
export const LINTED_TYPESCRIPT_PATTERN = /\.[cm]?tsx?$/v;

/** An installed package's directory, and the folder of its dependencies. */
export const PACKAGE_PATTERN =
  /^(?<modules>.*\/node_modules)\/(?:@[^\/]+\/)?[^\/]+/v;

/** A `declare module "name"`, which adds to another module's types. */
export const DECLARED_MODULE_PATTERN =
  /^\s*declare\s+module\s+["'](?<name>[^"']+)["']/gmv;

/** A `declare global`, which adds to every file's types. */
export const GLOBAL_PATTERN = /^\s*declare\s+global\b/mv;

/** An import or export, without which a file's declarations are global. */
export const MODULE_PATTERN = /^\s*(?:import|export)\b/mv;

/** A top-level declaration, which a file of comments has none of. */
export const DECLARATION_PATTERN =
  /^(?:abstract|class|const|declare|enum|function|interface|let|namespace|type|var)\b/mv;

/** What a file without any message reports. */
export const CLEAN_RESULT = {
  errorCount: 0,
  fatalErrorCount: 0,
  fixableErrorCount: 0,
  fixableWarningCount: 0,
  messages: [],
  suppressedMessages: [],
  warningCount: 0,
} as const;

/** Default ESLint configuration path relative to each project's root. */
export const DEFAULT_CONFIGURATION = "configuration/eslint.config.ts";

/** ESLint's binary in the workspace `node_modules`. */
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

/** The line a worker prints for one project. */
export const workerResponseSchema = z.object({
  id: z.string(),
  success: z.boolean(),
  terminalOutput: z.string(),
});
