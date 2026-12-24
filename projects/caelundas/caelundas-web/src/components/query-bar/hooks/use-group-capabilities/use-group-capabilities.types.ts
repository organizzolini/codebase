import type { GroupStripProperties } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout's say in the Group strip.
 */
export interface UseGroupCapabilitiesResult {
  canCollapse: GroupStripProperties["canCollapse"];
  canExpand: GroupStripProperties["canExpand"];
  facets: GroupStripProperties["facets"];
  hint: GroupStripProperties["hint"];
  onCollapseAll: GroupStripProperties["onCollapseAll"];
  onExpandAll: GroupStripProperties["onExpandAll"];
  // TODO: Declare what the hook returns.
}
