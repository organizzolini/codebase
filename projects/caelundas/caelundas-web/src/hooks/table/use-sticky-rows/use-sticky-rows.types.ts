// 🏷️ Types

/**
 * Clips the table's rows that pass under the rows stuck above them.
 */
export interface UseStickyRowsResult {
  /**
   * Applies the plan to a scroller's rows: each clipped, pushed, and its divider hidden.
   */
  clipUnderStickyStack: (container: HTMLElement | null) => void;
  // TODO: Declare what the hook returns.
}
