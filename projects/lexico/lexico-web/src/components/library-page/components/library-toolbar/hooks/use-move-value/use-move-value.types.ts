// 🏷️ Types

/**
 * Moves a value within a list.
 */
export interface UseMoveValueResult {
  /**
   * The values with the one at an index moved by an offset.
   */
  moveValue: (
    values: readonly string[],
    index: number,
    offset: -1 | 1,
  ) => string[];
  // TODO: Declare what the hook returns.
}
