import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/**
 * The link's query as the shared strips hold it, and its writer.
 */
export interface UseCalendarQueryResult {
  /** Writes a change to the link. */
  onChange: (next: QueryState) => void;
  /** What the link holds now. */
  value: QueryState;
}
