import { useNavigate } from "@tanstack/react-router";

import { toWindowSearch } from "../../../../components/page/calendar-date-picker/calendar-date-picker.utilities";
import { mergeLayoutSearch } from "../../use-layout-params.utilities";

import {
  toCompareChange,
  toDayOpenChange,
  toLayoutChange,
  toScaleChange,
} from "./use-layout.utilities";

import type { LayoutChange } from "../../use-layout-params.types";
import type { UseLayoutResult } from "./use-layout.types";

// 🧩 Hook

/**
 * Writes the changes of the layout, its days and its scale; a day opens as a new history entry, the comparison replaces it.
 */
export function useLayout(): UseLayoutResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const write = (change: LayoutChange, replace = false): void => {
    void navigate({ replace, search: mergeLayoutSearch(change) });
  };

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
      write({ ...toWindowSearch(layout, range), page: undefined });
    },
    handleScaleChange: (scale) => {
      write(toScaleChange(scale));
    },
  };
}
