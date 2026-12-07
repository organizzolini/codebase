import { useCalendarDatePicker } from "../../../../page/use-calendar-date-picker/use-calendar-date-picker";
import { useLayoutWriter } from "../use-layout-writer/use-layout-writer";

import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { LayoutChange } from "../../use-layout-parameters.types";
import type { UseLayoutResult } from "./use-layout.types";

// 🧩 Hook

/**
 * Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces it.
 */
export function useLayout(): UseLayoutResult {
  // 🪝 Hooks
  const { write } = useLayoutWriter();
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
      write(toDayOpenChange(layout, day));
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
function toCompareChange(enabled: boolean): LayoutChange {
  return { "layout.compare": enabled ? true : undefined };
}

/**
 * The link change for opening the layout below a day: its day, with the range's end and pages left behind.
 */
function toDayOpenChange(layout: LayoutName, day: string): LayoutChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.date": day,
    "layout.end": undefined,
    page: undefined,
  };
}

/**
 * The link change for a layout: the range's end stays behind with it.
 */
function toLayoutChange(layout: LayoutName): LayoutChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.end": undefined,
    page: undefined,
  };
}

/**
 * The link change for the timeline's scale.
 */
function toScaleChange(scale: TimelineScale): LayoutChange {
  return { "layout.scale": scale };
}
