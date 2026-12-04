import type {
  VirtualWindow,
  VirtualWindowInput,
} from "../../../components/calendar-display/virtual-list/calendar-virtual-window.types";

// 🏷️ Types

/**
 * Picks the rows of a long list to draw.
 */
export interface UseVirtualWindowResult {
  /**
   * Lays rows of the given heights end to end, returning each row's top and,
   * last, the height of them all.
   */
  getRowOffsets: (heights: readonly number[]) => number[];
  /**
   * Picks the rows shown for a scroll position, plus overscan on each side, found by binary search over the offsets.
   */
  getVirtualWindow: (input: VirtualWindowInput) => VirtualWindow;
  // TODO: Declare what the hook returns.
}
