import type { HTMLAttributes } from "react";

// 🏷️ Types

/** How many columns each widened card takes, by its key. */
export type CardWidths = Map<string, number>;

/** What makes the gap beside a card a handle. */
export type CardWidthsHandle = Pick<
  HTMLAttributes<HTMLElement>,
  | "aria-label"
  | "aria-orientation"
  | "aria-valuemin"
  | "onDoubleClick"
  | "onKeyDown"
  | "onPointerDown"
  | "role"
  | "tabIndex"
>;

/** Where widths are kept, and what packs a grid again. */
export interface UseCardWidthsProperties {
  pack: (grid: Element) => void;
  /** None for cards that keep their width. */
  widths: CardWidths | undefined;
}

/** What widens the cards of a grid. */
export interface UseCardWidthsResult {
  /** Given to an element directly within each card's list item. */
  handle: CardWidthsHandle;
}
