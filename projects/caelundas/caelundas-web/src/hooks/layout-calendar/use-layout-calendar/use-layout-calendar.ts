import { useMemo } from "react";

import {
  NO_FACETS,
  NO_GROUPING,
  NO_NATIVE_TOOLTIP,
} from "../../../components/layouts/layout-calendar/layout-calendar.constants";
import { useLayoutCalendarClusters } from "../use-layout-calendar-clusters/use-layout-calendar-clusters";

import { useCalendarGridRenderers } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useCellGroupOrdering } from "./hooks/use-cell-group-ordering/use-cell-group-ordering";
import { useEventCalendarEvents } from "./hooks/use-event-calendar-events/use-event-calendar-events";
import { useLayoutCalendarScale } from "./hooks/use-layout-calendar-scale/use-layout-calendar-scale";

import type {
  UseLayoutCalendarProperties,
  UseLayoutCalendarResult,
} from "./use-layout-calendar.types";

// 🧩 Hook

/**
 * Gives what the month, week and day layouts share, and picks by scale what differs: the frame, events and merging.
 */
export function useLayoutCalendar(
  properties: Readonly<UseLayoutCalendarProperties>,
): UseLayoutCalendarResult {
  const {
    allDayMode = "grouped",
    anchor,
    compact,
    events,
    facets = NO_FACETS,
    groupColors,
    grouping = NO_GROUPING,
    groupOrder,
    layout,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toCalendarEvents } = useEventCalendarEvents();
  const { cellGroupOrdering } = useCellGroupOrdering({ facets, groupOrder });
  const scale = useLayoutCalendarScale({ compact, layout });
  const clustered = useLayoutCalendarClusters({
    anchor,
    events,
    fields: cellGroupOrdering.fields,
    groupColors,
    grouping,
    groupOrder,
    layout,
    timeZone,
    tuning: scale.tuning,
  });
  const renderers = useCalendarGridRenderers({
    allDayMode,
    clustered,
    events,
    groupColors,
    grouping,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  });

  // 🏗 Setup
  const view = layout;
  const frame = useMemo(
    () => ({
      classNames: scale.geometry.classNames,
      date: anchor,
      i18n: NO_NATIVE_TOOLTIP,
      interactions: { drag: false, resize: false, selectSlot: false } as const,
      scrollMode: scale.geometry.scrollMode,
      timeZone,
      view,
      views: [view],
    }),
    [anchor, scale.geometry, timeZone, view],
  );
  // The month is drawn by the app, so the event calendar is handed none for it.
  const calendarEvents = useMemo(
    () =>
      toCalendarEvents(clustered.events, {
        isMonth: layout === "month",
        origins: clustered.origins,
      }),
    [clustered.events, clustered.origins, layout, toCalendarEvents],
  );
  const grid = useMemo(
    () => ({
      events: calendarEvents,
      onEventClick: clustered.handleEventClick,
      renderAllDaySection: renderers.renderAllDaySection,
      renderDayHeader: renderers.renderDayHeader,
      renderEvent: renderers.renderEvent,
      renderMoreContent: renderers.renderMoreContent,
    }),
    [
      calendarEvents,
      clustered.handleEventClick,
      renderers.renderAllDaySection,
      renderers.renderDayHeader,
      renderers.renderEvent,
      renderers.renderMoreContent,
    ],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    cellGroupOrdering,
    contentClassName: scale.geometry.contentClassName,
    frame,
    grid,
  };
}
