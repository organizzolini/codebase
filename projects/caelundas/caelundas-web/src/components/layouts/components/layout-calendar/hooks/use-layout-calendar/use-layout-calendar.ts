import { useMemo } from "react";

import { useLayoutNames } from "../../../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import {
  NO_GROUPING,
  NO_NATIVE_TOOLTIP,
} from "../../layout-calendar.constants";

import { useCalendarGridRenderers } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers";
import { useEventCalendarEvents } from "./hooks/use-event-calendar-events/use-event-calendar-events";
import { useLayoutCalendarClusters } from "./hooks/use-layout-calendar-clusters/use-layout-calendar-clusters";
import { useLayoutCalendarScale } from "./hooks/use-layout-calendar-scale/use-layout-calendar-scale";

import type {
  UseLayoutCalendarProperties,
  UseLayoutCalendarResult,
} from "./use-layout-calendar.types";

// 🧩 Hook

/**
 * Gives what the calendar layouts share, and picks by scale what differs: the frame, events and merging.
 */
export function useLayoutCalendar(
  properties: Readonly<UseLayoutCalendarProperties>,
): UseLayoutCalendarResult {
  const {
    allDayMode = "grouped",
    anchor,
    attributes,
    compact,
    events,
    fields,
    groupColors,
    grouping = NO_GROUPING,
    layout,
    onAllDayModeChange,
    onOpenDay,
    opening,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { toEventCalendarView } = useLayoutNames();
  const { toCalendarEvents } = useEventCalendarEvents();
  const scale = useLayoutCalendarScale({ compact, layout });
  const clustered = useLayoutCalendarClusters({
    anchor,
    attributes,
    crowdingLimit: scale.crowdingLimit,
    events,
    groupColors,
    grouping,
    layout,
    opening,
    timeZone,
  });
  const renderers = useCalendarGridRenderers({
    allDayMode,
    clustered,
    events,
    fields,
    groupColors,
    grouping,
    layout,
    onAllDayModeChange,
    onOpenDay,
    timeZone,
  });

  // 🏗 Setup
  const view = toEventCalendarView(layout);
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
  // The month and year are drawn by the app, so the event calendar is handed none for them.
  const calendarEvents = useMemo(
    () =>
      toCalendarEvents(clustered.events, {
        isMonth: layout === "calendar-month" || layout === "calendar-year",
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
  };
}
