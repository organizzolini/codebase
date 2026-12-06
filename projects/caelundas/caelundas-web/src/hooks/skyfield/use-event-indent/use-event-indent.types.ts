// 🏷️ Types

/**
 * What event indent gives.
 */
export interface UseEventIndentResult {
  /**
   * How far in from the left an event's first cell.
   */
  getEventIndent: (depth: number) => string;
}
