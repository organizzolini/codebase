import {
  SURFACE_CLASS_NAMES,
  VENDORED_SURFACE_CLASS_NAMES,
} from "../layouts/calendar-surfaces.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { LayoutCalendarGeometry } from "./layout-calendar.types";

// 🔐 Private Constants

// A phone's week scrolls sideways in the content area, with the hour column and day headers fixed.
// Page scroll mode lets that area own both axes; the "+N more" popover fits an event row.
const OVERFLOW_CLASS_NAMES = { morePopover: "w-80" };

// The hour column stacks above the event pills, which the calendar stacks
// from 10 up, and below the sticky day headers at 20.
const SCROLLING_WEEK_CLASS_NAMES = {
  timeGrid: "min-w-[48rem]",
  timeGridHeader: VENDORED_SURFACE_CLASS_NAMES.timeGridHeader,
  timeGutter: `${SURFACE_CLASS_NAMES.timeGutter} sticky start-0 z-[15]`,
};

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

/**
 * No tag roots, one array for every render.
 */
export const NO_FACETS: readonly FacetFieldsFragment[] = [];

/**
 * No grouping levels, one array for every render.
 */
export const NO_GROUPING: readonly EventGroupLevelInput[] = [];
