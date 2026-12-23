import type { SortDirection } from "../../../../../../../../../query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * The icon and name of the Reverse item.
 */
export interface ReverseItem {
  /**
   * The arrow for the direction Reverse turns to.
   */
  icon: ReactNode;
  /**
   * The item's name.
   */
  label: string;
}

/**
 * What a facet's menu needs to reorder lists and name Reverse.
 */
export interface UseFacetMenuResult {
  /**
   * Moves the item at an index one place left or right.
   */
  moveListItem: <Item>(
    list: readonly Item[],
    index: number,
    step: -1 | 1,
  ) => Item[];
  /**
   * Gives the Reverse item, naming the direction it turns to.
   */
  toReverseItem: (key?: "none" | SortDirection) => ReverseItem;
}
