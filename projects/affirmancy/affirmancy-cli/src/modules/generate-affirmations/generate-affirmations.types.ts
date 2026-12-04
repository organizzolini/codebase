// 🏷️ Types

/** A failed subject, with its thread id if started. */
export interface FailedSubject {
  readonly subject: string;
  readonly threadId?: string;
}
