import { useMemo } from "react";

import { COLOR_PALETTE } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";
import {
  PATH_SEPARATOR,
  TAG_ROOT_ORDER,
} from "../../../../../components/calendar-events/event-tag-pills/calendar-tag-colors.constants";

import type { CalendarEventTag } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseTagColorResult } from "./use-tag-color.types";

// 🧩 Hook

/**
 * Picks a tag pill's color.
 */
export function useTagColor(): UseTagColorResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The color of a tag's tree: one per tag root.
     */
    const getTagColor = (tag: CalendarEventTag): string => {
      const [root = ""] = tag.path.split(PATH_SEPARATOR);
      const position = TAG_ROOT_ORDER.indexOf(root);

      return String(
        COLOR_PALETTE[
          (position === -1 ? TAG_ROOT_ORDER.length + root.length : position) %
            COLOR_PALETTE.length
        ],
      );
    };

    return { getTagColor };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
