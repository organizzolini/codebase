import type { QueryBarProperties } from "@codebase/presentation";

// 🏷️ Types

/**
 * The strips left out of the bar and its sheet.
 */
export interface UseHiddenStripsResult {
  hidden: NonNullable<QueryBarProperties["hidden"]>;
  // TODO: Declare what the hook returns.
}
