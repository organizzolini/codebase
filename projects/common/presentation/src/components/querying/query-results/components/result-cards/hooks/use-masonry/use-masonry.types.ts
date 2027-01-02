import type { RefCallback as ReferenceCallback } from "react";

// 🏷️ Types

/** Where a card is among its grid's columns. */
export interface CardPlace {
  /** The first column it takes, from 0. */
  column: number;
  /** How many the grid has. */
  columns: number;
  /** How many it takes. */
  width: number;
}

/** What packs a grid's cards. */
export interface UseMasonryResult {
  /** The ref of the grid whose children are the cards; none while not a grid. */
  attach: ReferenceCallback<HTMLUListElement> | undefined;
  /** Packs a grid anew, for a card whose `data-width` changed. */
  pack: (grid: Element) => void;
}
