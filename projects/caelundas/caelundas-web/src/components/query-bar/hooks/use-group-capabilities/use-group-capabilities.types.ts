import type { AttributeQueryStripProperties } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout's say in the Group strip.
 */
export interface UseGroupCapabilitiesResult {
  canCollapse: AttributeQueryStripProperties["canCollapse"];
  canExpand: AttributeQueryStripProperties["canExpand"];
  facets: AttributeQueryStripProperties["facets"];
  hint: AttributeQueryStripProperties["hint"];
  onCollapseAll: AttributeQueryStripProperties["onCollapseAll"];
  onExpandAll: AttributeQueryStripProperties["onExpandAll"];
  // TODO: Declare what the hook returns.
}
