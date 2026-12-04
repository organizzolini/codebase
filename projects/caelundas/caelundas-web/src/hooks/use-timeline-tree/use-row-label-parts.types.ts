import type { CSSProperties, ReactNode } from "react";

// 🏷️ Types

/**
 * The caret a group row leads with and the class and tint of its name pill.
 */
export interface UseRowLabelPartsResult {
  /**
   * Right when the row is closed, down when it is open.
   */
  caret: ReactNode;
  /**
   * Muted for the events with no value.
   */
  pillClassName: string;
  tint: CSSProperties | undefined;
}
