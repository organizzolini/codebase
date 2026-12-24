import type { QueryMenuRow } from "../../query-menu-tree.types";
import type { KeyboardEvent } from "react";

// 🏷️ Types

/** A key pressed in a search box. */
export interface BoxKey {
  altKey: boolean;
  ctrlKey: boolean;
  key: string;
  metaKey: boolean;
  nativeEvent: { isComposing: boolean };
}

/** A search box's text and where its caret is. */
export interface SearchCaret {
  selectionStart: null | number;
  value: string;
}

/** What typing highlights, and what a highlight and a press do. */
export interface UseQueryMenuHighlightOptions {
  /** Whether a cap rules out a row's box. */
  isCapped: (row: QueryMenuRow) => boolean;
  /** Highlights the first row before any key moves. */
  leads: boolean;
  onMove: (key: string) => void;
  /**
   * Presses a row, or with `isTick` picks by its box.
   */
  onPress: (row: QueryMenuRow, isTick: boolean) => void;
}

/** The row a search box points to, and the box's keys. */
export interface UseQueryMenuHighlightResult {
  /**
   * The id of the highlighted row, if any.
   */
  activeId: string | undefined;
  /** Forgets the row moved to. */
  clear: () => void;
  highlighted: string | undefined;
  /**
   * Starts each row's id, and is the tree's own.
   */
  idPrefix: string;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /**
   * Hands over to a row that took the focus itself.
   */
  onRowFocus: (key: string) => void;
}
