import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * A card in a group's block, placed by its style.
 */
export interface EventCalendarBlockDrawing {
  /**
   * Where the card sits in its block.
   */
  style: CSSProperties;
  timeZone: string;
  variant: "block";
}

/**
 * An event as the grid's pill, a block card, or list row.
 */
export type EventCalendarDrawing =
  | EventCalendarBlockDrawing
  | EventCalendarGridDrawing
  | EventCalendarListDrawing;

/**
 * The hour grid's pill, with what it adds beside title and time.
 */
export interface EventCalendarGridDrawing {
  /**
   * What the pill says beside the title and time.
   */
  description: string | undefined;
  /**
   * The end of a long event the pill marks, `start` or `end`.
   */
  edge: string | undefined;
  variant: "grid";
}

/**
 * A row of a group's list, starting with its time.
 */
export interface EventCalendarListDrawing {
  /**
   * What the row starts with.
   */
  time: "none" | "range" | "start";
  timeZone: string;
  variant: "list";
}
