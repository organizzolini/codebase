import { useCallback } from "react";

import {
  getLayoutDays,
  getRangeDays,
  toDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { PHONE_LAYOUT_CLASS_NAME } from "../../../../../layouts/layouts.constants";

import { LAYOUT_UNITS } from "./use-layouts.constants";

import type { EventsDataset } from "../../../../../calendar-frame/events-api.types";
import type { CreateDatePicker } from "../../../../../layouts/hooks/use-layout-toolbar/hooks/use-toolbar-filters/use-toolbar-filters.types";
import type { UseLayoutsResult } from "./use-layouts.types";

// 🧩 Hook

/**
 * Gives what the layouts share under the toolbar: its date picker, the class names of the layout, and the zone to render times in.
 */
export function useLayouts(): UseLayoutsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The date picker's shown days and range handler; none without one.
   */
  const createDatePicker = useCallback<CreateDatePicker>((context) => {
    const { anchor, lastDay, layout, onRangeChange, scale, timeZone } = context;

    // The month layout names its own month, not its grid's leading and trailing
    // days. With no last day, a range is the anchor's month.
    const [from, to] = toDays(
      layout === "calendar-month"
        ? getRangeDays(anchor)
        : getLayoutDays(layout, anchor, { lastDay, scale }).visible,
    );

    return onRangeChange === undefined
      ? undefined
      : {
          onApply: onRangeChange,
          range: { from, to },
          smallest: LAYOUT_UNITS[layout],
          timeZone,
        };
  }, []);

  /**
   * Layout classes: phones fill the viewport less a strip, others the rest.
   */
  const getLayoutClassName = useCallback(
    (compact: boolean): string =>
      compact ? PHONE_LAYOUT_CLASS_NAME : "min-h-0 flex-1",
    [],
  );

  /**
   * The render zone: the data's own, or the browser's before any data.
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
