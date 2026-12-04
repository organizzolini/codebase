import { useMemo } from "react";

import {
  OVERFLOW_CLASS_NAMES,
  SCROLLING_WEEK_CLASS_NAMES,
} from "../../../components/calendar-display/events-calendar/events-calendar.constants";
import { usePickerPeriod } from "../../date-picker/use-picker-period/use-picker-period";

import type { DateRangeValue } from "../../../components/calendar-controls/calendar-date-picker/calendar-date-picker.types";
import type { CalendarToolbarProperties } from "../../../components/calendar-controls/calendar-toolbar/calendar-toolbar";
import type { EventsDataset } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseEventsCalendarResult } from "./use-events-calendar.types";

// 🧩 Hook

/**
 * Sets up the event calendar's date picker, layout and time zone.
 */
export function useEventsCalendar(): UseEventsCalendarResult {
  // 🪝 Hooks
  const { getPickerRange } = usePickerPeriod();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const createDatePicker = (
      context: Readonly<{
        agendaDays?: number | undefined;
        anchor: Date;
        onRangeChange?: ((range: DateRangeValue) => void) | undefined;
        scale: TimelineScale;
        timeZone: string;
        view: CalendarViewName;
      }>,
    ): CalendarToolbarProperties["datePicker"] => {
      const { agendaDays, anchor, onRangeChange, scale, timeZone, view } =
        context;

      return onRangeChange === undefined
        ? undefined
        : {
            onApply: onRangeChange,
            range: getPickerRange(view, anchor, { agendaDays, scale }),
            timeZone,
            view,
          };
    };
    const getViewLayout = (
      view: CalendarViewName,
      compact: boolean,
    ): {
      classNames: Record<string, string>;
      contentClassName: string | undefined;
      scrollMode: "contained" | "page";
    } => {
      return compact && view === "week"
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
    };
    const readTimeZone = (dataset: EventsDataset | null): string => {
      return (
        dataset?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
      );
    };

    return { createDatePicker, getViewLayout, readTimeZone };
  }, [getPickerRange]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
