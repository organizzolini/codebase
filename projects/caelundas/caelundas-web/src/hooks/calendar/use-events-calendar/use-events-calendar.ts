import {
  OVERFLOW_CLASS_NAMES,
  PHONE_LAYOUT_CLASS_NAME,
  SCROLLING_WEEK_CLASS_NAMES,
} from "../../../components/calendar/events-calendar/events-calendar.constants";

import type { EventsDataset } from "../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { CalendarToolbarProperties } from "../../../components/page/calendar-toolbar/calendar-toolbar";
import type {
  LayoutName,
  TimelineScale,
} from "../../layout/use-layout-parameters/layout-names.types";
import type { UseCalendarDatePickerResult } from "../../page/use-calendar-date-picker/use-calendar-date-picker.types";
import type { UseEventsCalendarResult } from "./use-events-calendar.types";

// 🧩 Hook

/**
 * Gives the events calendar functions.
 */
export function useEventsCalendar(): UseEventsCalendarResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createDatePicker,
    getLayoutClassName,
    getLayoutGeometry,
    readTimeZone,
  };
}

// 🔏 Private Functions

/**
 * What the toolbar's date picker needs: the days shown now and where to apply a range; none without one.
 */
function createDatePicker(
  context: Readonly<{
    anchor: Date;
    dates: Pick<UseCalendarDatePickerResult, "getPickerRange">;
    lastDay?: string | undefined;
    layout: LayoutName;
    onRangeChange?: ((range: DateRangeValue) => void) | undefined;
    scale: TimelineScale;
    timeZone: string;
  }>,
): CalendarToolbarProperties["datePicker"] {
  const { anchor, dates, lastDay, layout, onRangeChange, scale, timeZone } =
    context;

  return onRangeChange === undefined
    ? undefined
    : {
        layout,
        onApply: onRangeChange,
        range: dates.getPickerRange(layout, anchor, { lastDay, scale }),
        timeZone,
      };
}

/**
 * The class names of the layout under the toolbar: a phone's fills the viewport less a strip, any other the room left.
 */
function getLayoutClassName(compact: boolean): string {
  return compact ? PHONE_LAYOUT_CLASS_NAME : "min-h-0 flex-1";
}

/**
 * How a layout lays out: a phone's week scrolls sideways under a sticky hour column; every other layout scrolls inside itself.
 */
function getLayoutGeometry(
  layout: LayoutName,
  compact: boolean,
): {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
} {
  return compact && layout === "week"
    ? {
        classNames: SCROLLING_WEEK_CLASS_NAMES,
        contentClassName: "overflow-auto",
        scrollMode: "page",
      }
    : {
        classNames: OVERFLOW_CLASS_NAMES,
        contentClassName: undefined,
        scrollMode: "contained",
      };
}

/**
 * The zone the calendar renders times in: the one the data's events were
 * computed for, or the browser's own before any data is known.
 */
function readTimeZone(dataset: EventsDataset | null): string {
  return dataset?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}
