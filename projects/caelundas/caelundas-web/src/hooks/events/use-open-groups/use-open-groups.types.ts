import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What open groups gives.
 */
export interface UseOpenGroupsResult {
  /**
   * A card's classes: a pill when closed; open, a row-wide box.
   */
  getCardClassName: (isOpen: boolean, nested: boolean) => string;
  /**
   * The tint of an open card in its group's color.
   */
  getCardStyle: (color: null | string) => CSSProperties;
}
