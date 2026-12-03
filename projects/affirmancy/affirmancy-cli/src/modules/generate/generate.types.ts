// 🏷️ Types

/** A failed subject, with its run's thread id if started. */
export interface FailedSubject {
  readonly subject: string;
  readonly threadId?: string;
}

/** The flags `generate` takes; each is collected from repeated or comma-separated uses. */
export interface GenerateCommandOptions {
  /** Category slugs. */
  readonly category?: readonly string[];

  /** Grammatical combination ids to write for; every combination when absent. */
  readonly combination?: readonly string[];

  /** Subject slugs, optionally `<category>/<subject>`. */
  readonly subject?: readonly string[];
}
