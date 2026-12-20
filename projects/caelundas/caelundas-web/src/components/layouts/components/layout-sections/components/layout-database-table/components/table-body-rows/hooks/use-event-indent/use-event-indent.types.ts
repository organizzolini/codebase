import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What event indent gives.
 */
export interface UseEventIndentResult {
  /**
   * How far in an event's cell is padded.
   */
  getEventIndent: (index: number, depth: number) => CSSProperties | undefined;
}
