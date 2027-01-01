import { createContext } from "react";

import type {
  FacetsGrouping,
  ValuedAttribute,
} from "../../../calendar-frame/events-api.types";
import type { CalendarGroupsValue } from "./layout-calendar.types";

// 🔐 Private Constants

// 🔑 Public Constants

// The calendar sets each event's native `title` unless this drops it, and
// the tooltip the events are wrapped in says more.
export const NO_NATIVE_TOOLTIP = {
  functions: { formatEventLabel: (): undefined => undefined },
};

// The vendored calendar holds every touch on an event for a drag, which is off here.
/**
 * Lets a swipe that starts on an event scroll.
 */
export const SCROLLABLE_EVENTS_CLASS_NAME =
  "[&_[data-slot=event-calendar-event]]:touch-auto";

/** Marks an event's label in the hours, kept below the headings. */
export const LABEL_ATTRIBUTE = "data-grid-label";

/**
 * No attribute fields, one array for every render.
 */
export const NO_VALUED_ATTRIBUTES: readonly ValuedAttribute[] = [];

/**
 * No grouping facets, one array for every render.
 */
export const NO_GROUPING: FacetsGrouping = { facets: [] };

/**
 * What the cells draw groups from; nothing until the layout provides it.
 */
export const CalendarGroupsContext = createContext<CalendarGroupsValue>({
  colorOf: undefined,
  expanded: new Set(),
  failed: new Set(),
  fields: [],
  groupColors: undefined,
  grouping: NO_GROUPING,
  groups: null,
  icons: false,
  setPlaces: () => {},
  spans: undefined,
  toggle: () => {},
});
