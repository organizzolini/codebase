import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What name tint gives.
 */
export interface UseNameTintResult {
  /**
   * The tint of a colored event's name, as the calendar's pills.
   */
  getNameTint: (
    color: null | string,
    percent?: number,
  ) => CSSProperties | undefined;
}
