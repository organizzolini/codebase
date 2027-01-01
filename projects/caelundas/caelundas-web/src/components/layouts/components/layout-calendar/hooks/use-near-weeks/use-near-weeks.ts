import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { toEventFilterInput } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { WEEK_DAYS } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  addCalendarDays,
  getLayoutDays,
  toDays,
  toSunday,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { isHourLayout } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";
import { weekEventsOptions } from "../use-layout-calendar/calendar-events.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type {
  UseNearWeeksProperties,
  UseNearWeeksResult,
} from "./use-near-weeks.types";

// 🧩 Hook

/**
 * Reads the week shown and the weeks on either side, so the hour layouts scroll past their period without a wait.
 */
export function useNearWeeks(
  properties: Readonly<UseNearWeeksProperties>,
): UseNearWeeksResult {
  const { anchor, colorOf, events, layout } = properties;

  // 🪝 Hooks
  const client = useQueryClient();
  const filter = useMemo(
    () => toEventFilterInput(properties.filter),
    [properties.filter],
  );
  const sort = properties.sort?.length ? [...properties.sort] : undefined;

  // 🏗 Setup
  const { days, sundays } = listWeeks(layout, anchor);
  const reads = useQueries({
    queries: sundays.map((week) => ({
      ...weekEventsOptions(client, { filter, sort, sunday: week }),
      enabled: isHourLayout(layout),
    })),
  });
  const [before, current, after] = reads.map((read) => read.data);
  const near = useMemo(
    () => joinEvents(events, [current, before, after], colorOf),
    [after, before, colorOf, current, events],
  );
  const pendingKey = sundays
    .filter((_, index) => reads[index]?.isPending)
    .join("|");
  const pending = useMemo(() => new Set(pendingKey.split("|")), [pendingKey]);

  // 💪 Handlers
  const retry = (): void => {
    for (const read of reads) {
      if (read.isError) void read.refetch();
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    days,
    error: reads.find((read) => read.isError)?.error ?? null,
    events: near,
    pending,
    retry,
  };
}

// 🔏 Private Functions

/**
 * The loaded events with each week's others, an event of two weeks once, each week in the link's order.
 */
function joinEvents(
  events: readonly CalendarEventRecord[],
  weeks: readonly (readonly CalendarEventRecord[] | undefined)[],
  colorOf: UseNearWeeksProperties["colorOf"],
): readonly CalendarEventRecord[] {
  const joined = [...events];
  const seen = new Set<string>();

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { id } of events) seen.add(id);

  for (const week of weeks) {
    for (const event of week ?? []) {
      if (seen.has(event.id)) continue;

      seen.add(event.id);
      joined.push(
        colorOf === undefined ? event : { ...event, color: colorOf(event) },
      );
    }
  }

  return joined.length === events.length ? events : joined;
}

/**
 * The Sundays of the week shown and of those on either side, and their first and last days.
 */
function listWeeks(
  layout: UseNearWeeksProperties["layout"],
  anchor: Date,
): Pick<UseNearWeeksResult, "days"> & { sundays: string[] } {
  const [first] = toDays(getLayoutDays(layout, anchor).visible);
  const sunday = toSunday(first);
  const before = addCalendarDays(sunday, -WEEK_DAYS);

  return {
    days: [before, addCalendarDays(sunday, 2 * WEEK_DAYS - 1)],
    sundays: [before, sunday, addCalendarDays(sunday, WEEK_DAYS)],
  };
}
