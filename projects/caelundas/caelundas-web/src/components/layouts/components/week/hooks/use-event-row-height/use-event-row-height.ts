import { useCallback } from "react";

import {
  EVENT_ROW_BASE_HEIGHT,
  EVENT_ROW_CHROME_WIDTH,
  EVENT_ROW_MINIMUM_HEIGHT,
  PILL_CHARACTER_WIDTH,
  PILL_CHROME_WIDTH,
  PILL_GAP,
  PILL_LINE_HEIGHT,
} from "../../../timeline/components/calendar-event-row/calendar-event-row.constants";

import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseEventRowHeightResult } from "./use-event-row-height.types";

// 🧩 Hook

/**
 * Gives the height of an event row, its name and duration plus a line per wrapped tag line.
 */
export function useEventRowHeight(): UseEventRowHeightResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const getEventRowHeight = useCallback(
    (tags: readonly EventTagFieldsFragment[], width: number): number => {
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
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventRowHeight };
}
