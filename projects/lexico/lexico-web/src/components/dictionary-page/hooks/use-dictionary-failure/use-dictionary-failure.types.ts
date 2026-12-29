import type { QueryFailureDescription } from "@codebase/presentation";

// 🏷️ Types

/** The words of a failed read. */
export interface UseDictionaryFailureResult {
  /** Describe failure. */
  describeFailure: (error: Error) => QueryFailureDescription | undefined;
}
