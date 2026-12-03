// 🏷️ Types

/** A failed subject, with its thread id if started. */
export interface FailedSubject {
  readonly subject: string;
  readonly threadId?: string;
}

/** The flags `generate-affirmations` takes; each is collected from repeated or comma-separated uses. */
export interface GenerateAffirmationsCommandOptions {
  /** Grammar ids to write for; every grammar when absent. */
  readonly grammar?: readonly string[];

  /** Subject slugs, optionally `<type>/<subject>`. */
  readonly subject?: readonly string[];

  /** Subject types. */
  readonly type?: readonly string[];
}
