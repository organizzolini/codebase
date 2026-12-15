import { useCallback } from "react";

import { PHONE_LAYOUT_CLASS_NAME } from "../../../../components/layouts/layouts.constants";

import type { CreateDatePicker } from "../../../../components/layouts/hooks/use-calendar-toolbar-filters/use-calendar-toolbar-filters.types";
import type { EventsDataset } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
