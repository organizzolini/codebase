import { useCallback } from "react";

import { PHONE_LAYOUT_CLASS_NAME } from "../../../components/layouts/layouts/layouts.constants";

import type {
  CalendarDatePickerBinding,
  DateRangeValue,
} from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type { EventsDataset } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../layout/use-layout-parameters/layout-names.types";
import type { UseCalendarDatePickerResult } from "../../page/use-calendar-date-picker/use-calendar-date-picker.types";
import type { UseEventsCalendarResult } from "./use-events-calendar.types";

// 🧩 Hook

/**
 * Gives what the layouts share under the toolbar: its date picker, the class names of the layout, and the zone to render times in.
 */
export function useEventsCalendar(): UseEventsCalendarResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * What the toolbar's date picker needs: the days shown now and where to apply a range; none without one.
   */
  const createDatePicker = useCallback(
    (
      context: Readonly<{
        anchor: Date;
        dates: Pick<UseCalendarDatePickerResult, "getPickerRange">;
        lastDay?: string | undefined;
        layout: LayoutName;
        onRangeChange?: ((range: DateRangeValue) => void) | undefined;
        scale: TimelineScale;
        timeZone: string;
      }>,
    ): CalendarDatePickerBinding | undefined => {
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
    },
    [],
  );

  /**
   * The class names of the layout under the toolbar: a phone's fills the viewport less a strip, any other the room left.
   */
  const getLayoutClassName = useCallback(
    (compact: boolean): string =>
      compact ? PHONE_LAYOUT_CLASS_NAME : "min-h-0 flex-1",
    [],
  );

  /**
   * The zone the calendar renders times in: the one the data's events were computed for, or the browser's own before any data is known.
   */
  const readTimeZone = useCallback(
    (dataset: EventsDataset | null): string =>
      dataset?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createDatePicker, getLayoutClassName, readTimeZone };
}
