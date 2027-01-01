import type { GridGeometry, GridWindow } from "../../calendar-hour-grid.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/**
 * The day under the left edge, and the share of it past.
 */
export interface HeldPlace {
  day: string;
  fraction: number;
}

/**
 * What the link last opened, and the day scrolling then reported.
 */
export interface LinkPlace {
  opened: null | string;
  reported: null | string;
}

/**
 * The rows that scroll, and the period they are scrolled to.
 */
export interface UseGridScrollProperties {
  /**
   * The link's day, as `YYYY-MM-DD`, which is scrolled to as it changes.
   */
  anchorDay: string;
  geometry: GridGeometry;
  /**
   * Called with the day in the middle once scrolling past the period stops.
   */
  onDayScroll: (day: string) => void;
  period: readonly [string, string];
  root: ReferenceObject<HTMLDivElement | null>;
  /**
   * The width the days scroll in, in pixels; 0 until measured.
   */
  width: number;
}

/**
 * What grid scroll gives.
 */
export interface UseGridScrollResult {
  /**
   * The stretch to draw: what is on screen and a little around it.
   */
  window: GridWindow;
}
