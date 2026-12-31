import type { Modifiers, QueryMenuRow } from "../../query-menu-tree.types";
import type { KeyboardEvent, RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** The tree's one tab stop, and how focus moves. */
export interface UseQueryMenuFocusResult {
  /**
   * The key of the row holding the tab stop.
   */
  activeKey: string | undefined;
  /** Moves from the search box above columns into them. */
  enterColumns: (
    event: Pick<
      KeyboardEvent<HTMLElement>,
      "key" | "nativeEvent" | "preventDefault"
    >,
  ) => void;
  /** Moves to the row a key names, or presses the one it was typed on. */
  followKey: (
    event: Modifiers &
      Pick<KeyboardEvent<HTMLElement>, "key" | "preventDefault">,
    row: QueryMenuRow,
    press: (row: QueryMenuRow, isCheck: boolean) => void,
  ) => void;
  /**
   * Moves the tab stop to a row and focuses it.
   */
  moveTo: (key: string) => void;
  /**
   * Moves the tab stop to a row that took focus itself.
   */
  setActive: (key: string) => void;
  /**
   * The element holding the rows.
   */
  treeReference: ReferenceObject<HTMLDivElement | null>;
}
