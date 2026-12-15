// 🏷️ Types

/**
 * The lists of a timeline's groups.
 */
export interface UseGroupListsResult {
  /**
   * The ids of the first path down the rows, which start open.
   */
  firstPath: string[];
  /**
   * The ids of the group rows.
   */
  groupIds: string[];
  /**
   * The level of each group id, in the ids' order.
   */
  groupLevels: number[];
}
