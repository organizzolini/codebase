import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Finds the key an event is grouped under.
 */
export interface UseGroupKeysResult {
  /**
   * The color most of the events share, the first met winning a tie; none when none has one.
   */
  getDominantColor: (
    events: readonly CalendarEventRecord[],
  ) => string | undefined;
  /**
   * The key an event is grouped under: by default that of its first root in order, a default root before any other.
   */
  getPrimaryKey: (
    event: CalendarEventRecord,
    options: Readonly<{
      isDefault: boolean;
      level: number;
      picksTags?: boolean;
      roots: ReadonlyMap<string, number> | undefined;
    }>,
  ) => CalendarEventGroupKey | undefined;
  /**
   * A key's root's place in the order of roots, past every root when it has none.
   */
  getRootPlace: (
    key: CalendarEventGroupKey | undefined,
    roots: ReadonlyMap<string, number> | undefined,
  ) => number;
  // TODO: Declare what the hook returns.
}
