// 🏷️ Types

/** The flags `semantics` takes; each is collected from repeated or comma-separated uses. */
export interface SemanticsCommandOptions {
  /** Category slugs. */
  readonly category?: readonly string[];

  /** Subject slugs, optionally `<category>/<subject>`. */
  readonly subject?: readonly string[];
}
