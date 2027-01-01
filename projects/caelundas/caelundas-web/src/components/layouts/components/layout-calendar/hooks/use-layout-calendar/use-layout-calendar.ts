import { useMemo } from "react";

import { useLayoutNames } from "../../../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { isHourLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { NO_EVENTS } from "../../components/layout-calendar-frame/components/layout-calendar-week/layout-calendar-week.constants";
import {
  NO_GROUPING,
  NO_NATIVE_TOOLTIP,
} from "../../layout-calendar.constants";

import { useCalendarGridRenderers } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useEventCalendarEvents } from "./hooks/use-event-calendar-events/use-event-calendar-events";
import { useLayoutCalendarClusters } from "./hooks/use-layout-calendar-clusters/use-layout-calendar-clusters";
import { CROWDING_LIMITS } from "./hooks/use-layout-calendar-clusters/use-layout-calendar-clusters.constants";

import type {
  UseLayoutCalendarProperties,
  UseLayoutCalendarResult,
} from "./use-layout-calendar.types";

// 🧩 Hook

/**
 * Gives what the calendar layouts share, and how each merges its events: the frame, blocks and renderer.
 */
export function useLayoutCalendar(
  properties: Readonly<UseLayoutCalendarProperties>,
): UseLayoutCalendarResult {
  const {
    anchor,
    attributes,
    compact,
    days,
    events,
    fields,
    groupColors,
    grouping = NO_GROUPING,
    isDivided = false,
    layout,
    opening,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toEventCalendarView } = useLayoutNames();
  const { toCalendarEvents } = useEventCalendarEvents();
  const clustered = useLayoutCalendarClusters({
    attributes,
    // A group's own column has room for its events.
    crowdingLimit: isDivided
      ? undefined
      : CROWDING_LIMITS[layout === "calendar-week" || compact ? "week" : "day"],
    days,
    events,
    groupColors,
    grouping,
    isHours: isHourLayout(layout),
    opening,
    timeZone,
  });
  const renderers = useCalendarGridRenderers({
    clustered,
    fields,
    groupColors,
    grouping,
    timeZone,
  });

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
  const blocks = useMemo(
    () =>
      toCalendarEvents(clustered.events, {
        isMonth: layout === "calendar-month" || layout === "calendar-year",
        origins: clustered.origins,
      }),
    [clustered.events, clustered.origins, layout, toCalendarEvents],
  );
  // The app draws every layout itself, so the event calendar places no event.
  const grid = useMemo(
    () => ({
      events: NO_EVENTS,
      onEventClick: clustered.handleEventClick,
      renderEvent: renderers.renderEvent,
    }),
    [clustered.handleEventClick, renderers.renderEvent],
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
