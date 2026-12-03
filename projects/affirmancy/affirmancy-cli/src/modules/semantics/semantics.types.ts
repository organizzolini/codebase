// 🏷️ Types

/** The flags `semantics` takes; each is collected from repeated or comma-separated uses. */
export interface SemanticsCommandOptions {
  /** Subject slugs, optionally `<type>/<subject>`. */
  readonly subject?: readonly string[];

  /** Subject types. */
  readonly type?: readonly string[];
}
