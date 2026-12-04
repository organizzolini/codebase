import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The Layout menu's list and which of its rows can be picked.
 */
export interface UseLayoutItemsResult {
  /**
   * The layouts as radio rows, the timeline's scales nested beneath it.
   */
  createLayoutItems: () => CascaderNode[];
  /**
   * Whether a row can be picked: every layout, the timeline among them, though it holds its scales.
   */
  isLayoutChoice: () => boolean;
  // TODO: Declare what the hook returns.
}
