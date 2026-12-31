import type { RefCallback } from "react";

// 🏷️ Types

/** What packs a grid's cards. */
export interface UseMasonryResult {
  /** The ref of the grid whose children are the cards; none while not a grid. */
  attach: RefCallback<HTMLUListElement> | undefined;
}
