// 🏷️ Types

/**
 * Moves an item one step in a list.
 */
export interface UseMoveItemResult {
  /**
   * Moves the item at an index one step.
   */
  moveItem: <Item>(
    items: readonly Item[],
    index: number,
    step: -1 | 1,
  ) => Item[];
  // TODO: Declare what the hook returns.
}
