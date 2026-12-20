// 🏷️ Types

/** Locked skills missing from disk, or why that is unknown. */
export type MissingSkillsResult =
  | { readonly kind: "no-lockfile" }
  | { readonly kind: "read"; readonly missing: readonly string[] }
  | { readonly kind: "unreadable"; readonly reason: string };

/** One process to run in the workspace root. */
export interface ProcessCommand {
  readonly args: readonly string[];
  readonly executable: string;
  /**
   * Whether the process prints straight to this one's terminal. A restore is
   * slow and its progress is worth seeing; a `git` query is not.
   */
  readonly streamOutput?: boolean;
}

/** How one process ended. */
export interface ProcessResult {
  /** False when the executable could not be started at all. */
  readonly available: boolean;
  readonly status: number;
}
