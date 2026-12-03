// 🏷️ Types

/** A subject whose run failed, with the thread id of the run when one was started. */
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
