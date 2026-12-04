// 🏷️ Types

/**
 * Moves a list item one place left or right.
 */
export interface UseMoveItemResult {
  /**
   * The list with the item at an index moved one place left.
   */
  moveListItem: <Item>(
    list: readonly Item[],
    index: number,
    step: -1 | 1,
  ) => Item[];
  // TODO: Declare what the hook returns.
}
