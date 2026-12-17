import type { CalendarCardBox } from "../../components/layout-calendar/components/event-group-calendar/event-group-calendar.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What open groups gives.
 */
export interface UseOpenGroupsResult {
  /**
   * A calendar card's tint: open, or filling a subgroup's time.
   */
  getCalendarCardStyle: (
    isOpen: boolean,
    color: string | undefined,
    box?: CalendarCardBox,
  ) => CSSProperties;
  /**
   * A card's classes: a pill, a row-wide box, or its time.
   */
  getCardClassName: (
    isOpen: boolean,
    nested: boolean,
    box?: CalendarCardBox,
  ) => string;
  /**
   * The tint of an open card in its group's color.
   */
  getCardStyle: (color: null | string) => CSSProperties;
}
