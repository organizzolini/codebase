import { useCalendarDatePicker } from "../../../../components/query-bar/components/filter-strip/components/calendar-date-picker/components/date-picker-panel/hooks/use-calendar-date-picker/use-calendar-date-picker";
import { layoutNameSchema } from "../../layout-names.constants";
import { useLayoutQuery } from "../use-layout-query/use-layout-query";

import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { LayoutQueryChange } from "../use-layout-query/use-layout-query.types";
import type { UseLayoutResult } from "./use-layout.types";

// 🧩 Hook

/**
 * Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces it.
 */
export function useLayout(): UseLayoutResult {
  // 🪝 Hooks
  const { onChange: write } = useLayoutQuery();
  const { toDateSearch } = useCalendarDatePicker();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleCompareChange: (enabled) => {
      write(toCompareChange(enabled), true);
    },
    // A new history entry, so back returns to the layout above; everything else in the link stays.
    handleDayOpen: (layout, day) => {
      const opened = layoutNameSchema.safeParse(layout);

      if (opened.success) {
        write(toDayOpenChange(opened.data, day));
      }
    },
    handleLayoutChange: (layout) => {
      write(toLayoutChange(layout));
    },
    handleRangeChange: (layout, range) => {
      write({ ...toDateSearch(layout, range), page: undefined });
    },
    handleScaleChange: (scale) => {
      write(toScaleChange(scale));
    },
  };
}

// 🔏 Private Functions

/**
 * The link change for the comparison: on is written, off leaves it out.
 */
function toCompareChange(enabled: boolean): LayoutQueryChange {
  return { "layout.compare": enabled ? true : undefined };
}

/**
 * The link change for opening the layout below a day: its day, with the range's end and pages left behind.
 */
function toDayOpenChange(layout: LayoutName, day: string): LayoutQueryChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.date": day,
    "layout.end": undefined,
    page: undefined,
  };
}

/**
 * The link change for a layout: the range's end stays behind with it, and the scale with any layout but the timeline.
 */
function toLayoutChange(layout: LayoutName): LayoutQueryChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.end": undefined,
    ...(layout === "timeline" ? {} : { "layout.scale": undefined }),
    page: undefined,
  };
}

/**
 * The link change for the timeline's scale.
 */
function toScaleChange(scale: TimelineScale): LayoutQueryChange {
  return { "layout.scale": scale };
}
