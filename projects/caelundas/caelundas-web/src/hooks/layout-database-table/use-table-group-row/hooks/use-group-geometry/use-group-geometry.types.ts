// 🏷️ Types

/**
 * What group geometry gives.
 */
export interface UseGroupGeometryResult {
  /**
   * The height every group header has, as a CSS length.
   */
  getGroupHeight: () => string;
  /**
   * How far in from the left a group's button sits.
   */
  getGroupIndent: (depth: number) => string;
  /**
   * Where a group's header sticks, as a CSS length: below.
   */
  getGroupTop: (depth: number) => string;
}
