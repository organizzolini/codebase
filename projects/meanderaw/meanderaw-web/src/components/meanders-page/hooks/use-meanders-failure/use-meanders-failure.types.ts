import type { QueryFailureDescription } from "@codebase/presentation";

// 🏷️ Types

/** The words of a refused query. */
export interface UseMeandersFailureResult {
  /** Describe failure. */
  describeFailure: (error: Error) => QueryFailureDescription | undefined;
}
