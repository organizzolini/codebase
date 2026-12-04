import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * Tints a name from its color.
 */
export interface UseNameTintResult {
  /**
   * The tint of a colored event's name.
   */
  getNameTint: (
    color: null | string,
    percent?: number,
  ) => CSSProperties | undefined;
  // TODO: Declare what the hook returns.
}
