import { useMemo } from "react";

import { TIMELINE_SCALES } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.constants";
import { parseCalendarView } from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.utilities";

import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";
import type { UseLayoutValueResult } from "./use-layout-value.types";

// 🧩 Hook

/**
 * What the Layout menu ticks and opens for the layout shown, and how a pick is written to the link.
 */
export function useLayoutValue(): UseLayoutValueResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const toForcedBranches = (view: CalendarViewName): string[] =>
      view === "timeline" ? ["calendar:timeline"] : [];
    const toLayoutValue = (
      view: CalendarViewName,
      scale: TimelineScale,
    ): string[] => [
      `calendar:${view}`,
      ...(view === "timeline" ? [`scale:${scale}`] : []),
    ];
    const toOpenBranches = (
      opened: readonly string[],
      view: CalendarViewName,
    ): string[] => [...new Set([...opened, ...toForcedBranches(view)])];
    const applyLayoutLeaf = (
      leaf: string,
      context: Readonly<{
        handlers: UseCalendarDisplayResult["handlers"];
        view: CalendarViewName;
      }>,
    ): void => {
      const { handlers, view } = context;
      const colon = leaf.indexOf(":");
      const group = leaf.slice(0, colon);
      const value = leaf.slice(colon + 1);

      if (group === "calendar") {
        const next = parseCalendarView(value);

        if (next !== undefined) {
          handlers.handleViewChange(next);
        }
      } else if (group === "scale") {
        const scale = TIMELINE_SCALES.find((candidate) => candidate === value);

        if (scale !== undefined) {
          if (view !== "timeline") {
            handlers.handleViewChange("timeline");
          }

          handlers.handleScaleChange(scale);
        }
      }
    };

    return {
      applyLayoutLeaf,
      toForcedBranches,
      toLayoutValue,
      toOpenBranches,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
