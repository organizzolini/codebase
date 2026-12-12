import type {
  VirtualWindow,
  VirtualWindowInput,
} from "../../../components/layout-states/virtual-list/calendar-virtual-window.types";

// 🏷️ Types

/**
 * What virtual window gives.
 */
export interface UseVirtualWindowResult {
  /**
   * Lays rows of the given heights end to end, returning.
   */
  getRowOffsets: (heights: readonly number[]) => number[];
  /**
   * Picks the rows shown for a scroll position, plus overscan.
   */
  getVirtualWindow: (input: VirtualWindowInput) => VirtualWindow;
}
