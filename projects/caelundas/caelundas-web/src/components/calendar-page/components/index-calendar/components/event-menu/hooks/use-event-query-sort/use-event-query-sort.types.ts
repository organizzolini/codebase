import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  EventQuerySections,
  EventQueryValue,
} from "../../event-menu.types";

// 🏷️ Types

/** A slug and how the site draws it, in menu order. */
export type EventFieldLook = readonly [
  string,
  Readonly<{ icon: string; note: string }>,
];

/** A column or sort as a menu draws it. */
export interface EventFieldOption {
  icon: string;
  name: string;
  note: string;
  slug: string;
}

/**
 * What the hook gives: the Sort by choices of an event.
 */
export interface UseEventQuerySortResult {
  /**
   * Lists the attributes and timings an event can sort by.
   */
  buildSortSections: (
    event: Readonly<CalendarEventRecord>,
    query: Readonly<EventQueryValue>,
  ) => EventQuerySections;
}
