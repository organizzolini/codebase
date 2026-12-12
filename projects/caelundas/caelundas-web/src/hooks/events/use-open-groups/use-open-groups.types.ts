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
  /**
   * The ids open to start with: the one asked.
   */
  getInitialOpen: (id: string | undefined) => Set<string>;
  /**
   * The open ids with one more opened, or closed again.
   */
  toggleOpen: (open: ReadonlySet<string>, id: string) => Set<string>;
}
