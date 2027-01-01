import { z } from "zod";

// 🔐 Private Constants

/** Where Nx keeps its task-result database unless told otherwise. */
const DEFAULT_DATA_DIRECTORY = ".nx/workspace-data";

/** Where Nx keeps its task outputs unless told otherwise. */
const DEFAULT_CACHE_DIRECTORY = ".nx/cache";

/** Linux files Nx reads the machine id from, in order. */
const DEFAULT_MACHINE_ID_FILES = "/var/lib/dbus/machine-id /etc/machine-id";

// 🔑 Public Constants

/** Whether GitHub refused the token; a rate limit is no refusal. */
export const isRefused = (reason: string): boolean =>
  /\(HTTP (?:403|404)\)/u.test(reason) && !/rate limit/iu.test(reason);

/** Input variables read by integration commands; each is optional. */
export const environmentSchema = z.object({
  ARGUMENTS: z.string().optional(),
  /** A push's previous tip, `github.event.before`. */
  BEFORE: z.string().optional(),
  /** How a comparison leg's build ended: its step's `outcome`. */
  COMPARISON_BUILD_OUTCOME: z.string().optional(),
  GITHUB_ENV: z.string().optional(),
  /** The event that triggered the run, such as `push` or `merge_group`. */
  GITHUB_EVENT_NAME: z.string().optional(),
  /** The ref a run is for; a merge group's names the pull request. */
  GITHUB_REF: z.string().optional(),
  GITHUB_REPOSITORY: z.string().optional(),
  GITHUB_SERVER_URL: z.string().optional(),
  /** The pull request head commit SHA checked by `verify-codeql`. */
  HEAD_SHA: z.string().optional(),
  INCLUDE_TEMPLATES: z.string().optional(),
  /**
   * The files to read this machine's id from, space separated, in priority
   * order. Nx reads the same two on Linux.
   */
  MACHINE_ID_FILES: z
    .string()
    .optional()
    .transform((value) => value || DEFAULT_MACHINE_ID_FILES),
  /** Whether `compare-normalization` reads no rows, as without secrets: "true". */
  NORMALIZATION_SCHEMA_ONLY: z.string().optional(),
  NX_BASE: z.string().optional(),
  /** Where Nx keeps its task outputs; the override Nx itself reads. */
  /** Whether the job restores, and later saves, the Nx task cache: "true". */
  NX_CACHE: z.string().optional(),
  NX_CACHE_DIRECTORY: z
    .string()
    .optional()
    .transform((value) => value || DEFAULT_CACHE_DIRECTORY),
  /** The CI leg's cache scope, which names its cache artifact. */
  NX_CACHE_SCOPE: z.string().optional(),
  /** Where a push's base comes from: `last-successful` or `push-before`. */
  NX_BASE_SOURCE: z.string().optional(),
  NX_HEAD: z.string().optional(),
  /** The shared cache server's token, never printed. */
  NX_SELF_HOSTED_REMOTE_CACHE_ACCESS_TOKEN: z.string().optional(),
  /** The shared cache server Nx reads and writes, when one started. */
  NX_SELF_HOSTED_REMOTE_CACHE_SERVER: z.string().optional(),
  /** Whether the job resolved `NX_BASE` and `NX_HEAD`: "true". */
  NX_SHAS: z.string().optional(),
  /** Where Nx keeps its task-result database; the override Nx itself reads. */
  NX_WORKSPACE_DATA_DIRECTORY: z
    .string()
    .optional()
    .transform((value) => value || DEFAULT_DATA_DIRECTORY),
  /** The pull request whose description a command reads or writes. */
  PULL_REQUEST: z.string().optional(),
  /** The pull request author login checked by `verify-codeql`. */
  PULL_REQUEST_AUTHOR: z.string().optional(),
  RUNNER_TEMP: z.string().optional(),
  TARGET: z.string().optional(),
});
