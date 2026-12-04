import { useMemo } from "react";

import {
  SPACES,
  WORD_START,
} from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.constants";
import { CLUSTER_ID_PREFIX } from "../../calendar/use-calendar-grid-renderers/hooks/use-calendar-clusters/calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventLabel } from "../../../components/calendar-events/event-glyphs/components/calendar-glyphs/calendar-glyphs.types";
import type { UseEventLabelResult } from "./use-event-label.types";

// 🧩 Hook

/**
 * Splits an event's name into symbols and words.
 */
export function useEventLabel(): UseEventLabelResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getEventLabel = (event: CalendarEventRecord): EventLabel => {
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
    };

    return { getEventLabel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
