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
 * How an event is drawn: as the hour grid's pill, a card in a block, or a row of a list.
 */
export type EventCalendarDrawing =
  | EventCalendarBlockDrawing
  | EventCalendarGridDrawing
  | EventCalendarListDrawing;

/**
 * The hour grid's pill, with what it says beside the title and time.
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
