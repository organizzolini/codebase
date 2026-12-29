import type { QueryBarProperties } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout's say in the Group strip.
 */
export interface UseGroupCapabilitiesResult {
  canCollapse: QueryBarProperties["canCollapse"];
  canExpand: QueryBarProperties["canExpand"];
  hint: QueryBarProperties["hint"];
  locked: QueryBarProperties["locked"];
  onCollapseAll: QueryBarProperties["onCollapseAll"];
  onExpandAll: QueryBarProperties["onExpandAll"];
  // TODO: Declare what the hook returns.
}
