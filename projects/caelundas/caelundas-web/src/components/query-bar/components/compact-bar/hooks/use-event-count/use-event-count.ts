import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { COUNT_FORMAT } from "@codebase/presentation";

import { calendarEventsOptions } from "../../../../../calendar-frame/events-api.utilities";
import { readWindowDays } from "../../../../../calendar-page/components/index-calendar/calendar-loader.utilities";
import {
  toCalendarEventsInput,
  toEventFilterInput,
} from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";

import type {
  UseEventCountProperties,
  UseEventCountResult,
} from "./use-event-count.types";

// 🧩 Hook

/**
 * Counts the events of the link's days that match its filters, since some layouts never read that total.
 */
export function useEventCount(
  properties: Readonly<UseEventCountProperties>,
): UseEventCountResult {
  // 🪝 Hooks
  const { data } = useQuery({
    ...calendarEventsOptions(
      toCalendarEventsInput({
        days: readWindowDays(properties),
        filter: toEventFilterInput(properties.filtering?.rules),
        pagination: { page: 1, size: 1 },
      }),
    ),
    // The last count stays up while a changed filter's loads.
    placeholderData: keepPreviousData,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { showLabel: toShowLabel(data?.eventPage?.page.total) };
}

// 🔏 Private Functions

/** The words for a count, naming no number before there is one. */
function toShowLabel(count: number | undefined): string {
  if (count === undefined) return "Show events";

  return `Show ${COUNT_FORMAT.format(count)} event${count === 1 ? "" : "s"}`;
}
