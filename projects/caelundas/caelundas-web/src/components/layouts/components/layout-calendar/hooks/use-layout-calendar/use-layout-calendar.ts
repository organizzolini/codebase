import { useMemo } from "react";

import { useLayoutNames } from "../../../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { NO_EVENTS } from "../../components/layout-calendar-frame/components/layout-calendar-week/layout-calendar-week.constants";
import { NO_NATIVE_TOOLTIP } from "../../layout-calendar.constants";

import { useCalendarGridRenderers } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useEventCalendarEvents } from "./hooks/use-event-calendar-events/use-event-calendar-events";

import type {
  UseLayoutCalendarProperties,
  UseLayoutCalendarResult,
} from "./use-layout-calendar.types";

// 🧩 Hook

/**
 * Gives what the calendar layouts share: the frame, blocks and renderer.
 */
export function useLayoutCalendar(
  properties: Readonly<UseLayoutCalendarProperties>,
): UseLayoutCalendarResult {
  const { anchor, layout, timeZone } = properties;

  // 🪝 Hooks
  const { toEventCalendarView } = useLayoutNames();
  const { blocks, origins } = useEventCalendarEvents(properties);
  const { renderEvent } = useCalendarGridRenderers({ origins });

  // 🏗 Setup
  const view = toEventCalendarView(layout);
  const frame = useMemo(
    () => ({
      date: anchor,
      i18n: NO_NATIVE_TOOLTIP,
      interactions: { drag: false, resize: false, selectSlot: false } as const,
      timeZone,
      view,
      views: [view],
    }),
    [anchor, timeZone, view],
  );
  // The app draws every layout itself, so the event calendar places no event.
  const grid = useMemo(
    () => ({ events: NO_EVENTS, renderEvent }),
    [renderEvent],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    blocks,
    frame,
    grid,
  };
}
