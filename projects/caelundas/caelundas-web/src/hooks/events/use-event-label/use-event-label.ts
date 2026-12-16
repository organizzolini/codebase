import { useCallback } from "react";

import {
  CLUSTER_ID_PREFIX,
  SPACES,
  WORD_START,
} from "./use-event-label.constants";

import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { EventLabel, UseEventLabelResult } from "./use-event-label.types";

// 🧩 Hook

/**
 * Splits an event's name into symbols and English words, starting where its note says.
 */
export function useEventLabel(): UseEventLabelResult {
  // 🪝 Hooks

  // 🏗 Setup
  const getEventLabel = useCallback(
    (event: CalendarEventRecord): EventLabel => {
      const { id, name: summary, note: description } = event;

      if (id.startsWith(CLUSTER_ID_PREFIX)) {
        return { details: undefined, glyphs: summary, name: summary };
      }

      const boundary =
        description !== "" && summary.endsWith(description)
          ? summary.length - description.length
          : summary.search(WORD_START);
      // A summary with no English has no boundary, and so no symbols apart from
      // its name: the slice before a boundary of 0 is empty.
      const symbols = summary
        .slice(0, Math.max(boundary, 0))
        .replaceAll(SPACES, "");
      const words = boundary < 0 ? "" : summary.slice(boundary).trim();
      const name = words === "" ? summary : words;

      return {
        details: ["", name].includes(description) ? undefined : description,
        glyphs: symbols === "" ? summary : symbols,
        name,
      };
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getEventLabel };
}
