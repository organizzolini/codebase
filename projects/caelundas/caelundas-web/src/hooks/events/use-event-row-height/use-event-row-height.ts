import { useMemo } from "react";

import {
  EVENT_ROW_BASE_HEIGHT,
  EVENT_ROW_CHROME_WIDTH,
  EVENT_ROW_MINIMUM_HEIGHT,
  PILL_CHARACTER_WIDTH,
  PILL_CHROME_WIDTH,
  PILL_GAP,
  PILL_LINE_HEIGHT,
} from "../../../components/calendar-events/calendar-event-row/calendar-event-row.constants";

import type { CalendarEventTag } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseEventRowHeightResult } from "./use-event-row-height.types";

// 🧩 Hook

/**
 * Sizes an event row by its wrapped tags.
 */
export function useEventRowHeight(): UseEventRowHeightResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getEventRowHeight = (
      tags: readonly CalendarEventTag[],
      width: number,
    ): number => {
      const available = width - EVENT_ROW_CHROME_WIDTH;
      let lines = 0;
      let used = 0;
      // A tag under two parents arrives once a path but is drawn once.
      const drawn = new Set<string>();

      for (const tag of tags) {
        if (drawn.has(tag.id)) {
          continue;
        }

        drawn.add(tag.id);

        const pill = tag.name.length * PILL_CHARACTER_WIDTH + PILL_CHROME_WIDTH;

        if (lines === 0 || used + PILL_GAP + pill > available) {
          lines += 1;
          used = pill;
        } else {
          used += PILL_GAP + pill;
        }
      }

      return Math.max(
        EVENT_ROW_MINIMUM_HEIGHT,
        EVENT_ROW_BASE_HEIGHT + lines * PILL_LINE_HEIGHT,
      );
    };

    return { getEventRowHeight };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
