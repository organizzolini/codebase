import type { QueryFailureDescription } from "@codebase/presentation";

// 🏷️ Types

/** The words of a failed read. */
export interface UseQueryFailureResult {
  /** Describe failure. */
  describeFailure: (error: Error) => QueryFailureDescription | undefined;
}
