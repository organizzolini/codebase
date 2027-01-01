import { useCallback } from "react";

import {
  getLayoutDays,
  getRangeDays,
  toDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { PAGE_SCROLLING_CLASS_NAME } from "../../../../../layouts/layouts.constants";

import { LAYOUT_UNITS } from "./use-layouts.constants";

import type { CreateDatePicker } from "../../../../../layouts/hooks/use-layout-toolbar/hooks/use-toolbar-filters/use-toolbar-filters.types";
import type { UseLayoutsResult } from "./use-layouts.types";

// 🧩 Hook

/**
 * Gives what the layouts share under the toolbar: its date picker and the class names of the layout.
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
   * Layout classes: under a floating query bar, the page scrolls.
   */
  const getLayoutClassName = useCallback(
    (isPageScrolling: boolean): string =>
      isPageScrolling ? PAGE_SCROLLING_CLASS_NAME : "min-h-0 flex-1",
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createDatePicker, getLayoutClassName };
}
