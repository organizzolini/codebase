// 🏷️ Types

/**
 * An event as the grid's pill, or a list row.
 */
export type EventCalendarDrawing =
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
   * Whether the row starts with the event's time.
   */
  showTime: boolean;
  timeZone: string;
  variant: "list";
}
