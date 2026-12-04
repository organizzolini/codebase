import type { CSSProperties, ReactNode } from "react";

// 🏷️ Types

/**
 * A group row's caret and its name pill's class and tint.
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
