import { createContext } from "react";

import type {
  FacetsGrouping,
  ValuedAttribute,
} from "../../../calendar-frame/events-api.types";
import type {
  CalendarGroupsValue,
  LayoutCalendarGeometry,
} from "./layout-calendar.types";

// 🔐 Private Constants

// Wide enough for the days' button, as "Dec 13-19".
const WEEK_GUTTER_CLASS_NAME = "[--ec-gutter-width:6rem]";

// A phone's week scrolls sideways in the content area, with the hour column and day headers fixed.
// Page scroll mode lets that area own both axes; the "+N more" popover fits an event row.
const OVERFLOW_CLASS_NAMES = { morePopover: "w-80" };

// The hour column stacks above the event pills, which the calendar stacks
// from 10 up, and below the sticky day headers at 20.
const SCROLLING_WEEK_CLASS_NAMES = {
  timeGrid: `min-w-[48rem] ${WEEK_GUTTER_CLASS_NAME}`,
  timeGridHeader: "bg-background",
  timeGutter: "bg-background sticky start-0 z-[15]",
};

// Solid, as the events scroll beneath it.
const PAGE_CLASS_NAMES = { timeGridHeader: "bg-background!" };

// 🔑 Public Constants

/**
 * A scale that scrolls inside itself.
 */
export const CONTAINED_GEOMETRY: LayoutCalendarGeometry = {
  classNames: OVERFLOW_CLASS_NAMES,
  contentClassName: undefined,
  scrollMode: "contained",
};

/**
 * A week that scrolls inside itself.
 */
export const WEEK_GEOMETRY: LayoutCalendarGeometry = {
  ...CONTAINED_GEOMETRY,
  classNames: { ...OVERFLOW_CLASS_NAMES, timeGrid: WEEK_GUTTER_CLASS_NAME },
};

/**
 * A scale that scrolls with a wide page, under fixed headers.
 */
export const PAGE_GEOMETRY: LayoutCalendarGeometry = {
  ...CONTAINED_GEOMETRY,
  classNames: { ...CONTAINED_GEOMETRY.classNames, ...PAGE_CLASS_NAMES },
  scrollMode: "page",
};

/**
 * A week that scrolls with a wide page.
 */
export const PAGE_WEEK_GEOMETRY: LayoutCalendarGeometry = {
  ...WEEK_GEOMETRY,
  classNames: { ...WEEK_GEOMETRY.classNames, ...PAGE_CLASS_NAMES },
  scrollMode: "page",
};

/**
 * A phone's week, which scrolls sideways under a sticky hour column.
 */
export const SCROLLING_GEOMETRY: LayoutCalendarGeometry = {
  classNames: SCROLLING_WEEK_CLASS_NAMES,
  contentClassName: "overflow-auto",
  scrollMode: "page",
};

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
