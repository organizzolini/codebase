// 🏷️ Types

/**
 * A stretch of the timeline's header.
 */
export interface TimelineAxisPart {
  key: string;
  /**
   * What the header says; none before the days are known.
   */
  label: string | undefined;
  /**
   * How long it runs beside the others.
   */
  span: number;
}

/**
 * A column of the timeline, and whether it holds today.
 */
export interface TimelineAxisUnit extends TimelineAxisPart {
  isToday: boolean;
}

/**
 * The timeline's header, as the Gantt writes it.
 */
export interface UseTimelineAxisResult {
  /**
   * Where the opening day falls, as a share of the width.
   */
  center: number;
  /**
   * The rows over the columns, the longest periods first.
   */
  headings: TimelineAxisPart[][];
  units: TimelineAxisUnit[];
  /**
   * The least width of all the columns, as CSS.
   */
  width: string;
}
