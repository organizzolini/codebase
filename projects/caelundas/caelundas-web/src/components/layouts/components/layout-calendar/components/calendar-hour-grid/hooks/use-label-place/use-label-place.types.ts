import type { GridGeometry, GridWindow } from "../../calendar-hour-grid.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/**
 * The grid, and what changes the labels in it.
 */
export interface UseLabelPlaceProperties {
  geometry: GridGeometry;
  root: ReferenceObject<HTMLDivElement | null>;
  /**
   * The part of the rows drawn.
   */
  window: GridWindow;
}

/**
 * Nothing: the hook moves the labels itself.
 */
export type UseLabelPlaceResult = Record<string, never>;
