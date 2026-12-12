import { useMemo } from "react";

import {
  NO_FACETS,
  NO_GROUPING,
  NO_NATIVE_TOOLTIP,
} from "../../../components/layouts/layout-calendar/layout-calendar.constants";
import { useLayoutCalendarClusters } from "../use-layout-calendar-clusters/use-layout-calendar-clusters";

import { useCalendarGridRenderers } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useGroupSort } from "./hooks/use-group-sort/use-group-sort";
import { useLayoutCalendarScale } from "./hooks/use-layout-calendar-scale/use-layout-calendar-scale";
import { useWeekEvents } from "./hooks/use-week-events/use-week-events";

import type {
  UseLayoutCalendarProperties,
  UseLayoutCalendarResult,
} from "./use-layout-calendar.types";

// 🧩 Hook

/**
 * Gives the calendar layout what its month, week and day share, and picks what differs with the scale: its frame, its events and how they merge.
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
    layout,
    onAllDayModeChange,
    onOpenDay,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toCalendarEvents } = useWeekEvents();
  const { groupSort, roots } = useGroupSort({ facets, sort });
  const scale = useLayoutCalendarScale({ compact, layout });
  const clustered = useLayoutCalendarClusters({
    anchor,
    events,
    groupColors,
    grouping,
    layout,
    roots,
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
    contentClassName: scale.geometry.contentClassName,
    frame,
    grid,
    groupSort,
  };
}
