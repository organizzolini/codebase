// 🏷️ Types

/** `--projects` patterns and `--tags` tags that matched no project. */
export interface UnmatchedSelection {
  readonly projects: readonly string[];
  readonly tags: readonly string[];
}
