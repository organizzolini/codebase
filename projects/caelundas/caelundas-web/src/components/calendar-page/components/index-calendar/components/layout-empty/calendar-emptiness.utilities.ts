import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import {
  isEdgesLayout,
  isMetricLayout,
} from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import {
  toDays,
  toEventDays,
} from "../../hooks/use-calendar-days/calendar-days.utilities";
import { toCalendarEventsInput } from "../layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { TOP_LEVEL } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";

import type {
  CalendarEventRecord,
  CalendarEventsRead,
  DateSpan,
  EventFilterGroupInput,
  EventFilterRuleInput,
} from "../../../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  CalendarEmptiness,
  EmptinessContext,
} from "../../calendar-loader.types";
import type {
  GroupTree,
  LoadedLevel,
} from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

// 🔏 Private Functions

/**
 * Explains why the load's days hold no events: from the top level's total on a grouped layout, from the events on another.
 */
export async function describeLoad(
  search: CalendarSearch,
  reads: Readonly<{
    events: Promise<{ events: readonly CalendarEventRecord[] }>;
    groups: Promise<GroupTree | null>;
  }>,
  context: EmptinessContext,
): Promise<CalendarEmptiness | null> {
  if (search.layout === "skyfield") {
    return null;
  }

  const [{ events }, groups] = await Promise.all([reads.events, reads.groups]);
  // Each event's first and last local day, read once for every check below.
  const spans = Array.from(events, toEventDays);

  if (groups !== null) {
    return isGroupedSettled(
      {
        layout: search.layout,
        spans,
        top: groups.store.levels.get(TOP_LEVEL),
      },
      context.visible,
    )
      ? null
      : describeEmptiness({ ...context, spans: [] });
  }

  if (isMetricLayout(search.layout)) {
    return null;
  }

  return describeEmptiness({
    ...context,
    spans: await readShownSpans(search.layout, spans, context),
  });
}

/**
 * Explains why the view's days hold no events. A one-row probe runs only when
 * a filter emptied them.
 */
async function describeEmptiness(
  data: EmptinessContext & { spans: readonly (readonly [string, string])[] },
): Promise<CalendarEmptiness | null> {
  const { dataset, filtered, spans, visible } = data;
  const days = toDays(visible);

  if (hasShown(spans, days)) {
    return null;
  }

  if (dataset === null) {
    return { kind: "database" };
  }

  if (visible.end <= dataset.start) {
    return { dataset, jumpTo: dataset.start, kind: "range" };
  }

  if (visible.start > dataset.end) {
    return { dataset, jumpTo: dataset.end, kind: "range" };
  }

  if (!filtered) {
    return { kind: "match" };
  }

  // One unfiltered event in the shown days is all the notice asks of the API.
  const [answer] = await readCalendarEvents([
    toCalendarEventsInput({
      days,
      pagination: { limit: 1, page: 1 },
    }),
  ]);

  return hasShown(Array.from(readProbeEvents(answer), toEventDays), days)
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Whether a top-level group counts an event running through a shown day, by a span count above none.
 */
function hasRunThrough(top: LoadedLevel | undefined): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const node of top?.nodes ?? []) {
    if (node.spanCounts?.some((count) => count > 0)) {
      return true;
    }
  }

  return false;
}

/**
 * Whether an event's days overlap the days a view shows.
 */
function hasShown(
  spans: readonly (readonly [string, string])[],
  days: readonly [string, string],
): boolean {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const [startDay, lastDay] of spans) {
    if (startDay <= days[1] && lastDay >= days[0]) {
      return true;
    }
  }

  return false;
}

/**
 * Whether a grouped load's groups settle its notice: a week's or day's by its edge events and spans, another's by its top level's total.
 */
function isGroupedSettled(
  load: Readonly<{
    layout: CalendarSearch["layout"];
    spans: readonly (readonly [string, string])[];
    top: LoadedLevel | undefined;
  }>,
  visible: DateSpan,
): boolean {
  if (isEdgesLayout(load.layout)) {
    // A week's or day's groups count an event ending at its opening midnight, so its edge events and spans settle the notice.
    return hasShown(load.spans, toDays(visible)) || hasRunThrough(load.top);
  }

  // A top level without groups lists no events, as for any empty load.
  return load.top?.page.total !== 0;
}

/**
 * Extracts event records from an optional `calendarEvents` probe answer.
 */
function readProbeEvents(
  answer: CalendarEventsRead | undefined,
): readonly CalendarEventRecord[] {
  return answer?.eventPage?.events ?? [];
}

/**
 * The spans the notice judges: when a week's or day's own edges show none, one row of those running through it.
 */
async function readShownSpans(
  layout: CalendarSearch["layout"],
  spans: readonly (readonly [string, string])[],
  context: EmptinessContext,
): Promise<readonly (readonly [string, string])[]> {
  const days = toDays(context.visible);

  if (!isEdgesLayout(layout) || hasShown(spans, days)) {
    return spans;
  }

  const [answer] = await readCalendarEvents([
    toCalendarEventsInput({
      days,
      filter: withoutEndingOn(context.filter, days[0]),
      pagination: { limit: 1, page: 1 },
    }),
  ]);

  return Array.from(readProbeEvents(answer), toEventDays);
}

/**
 * The filter with its events that end on `day` left out, beside any the link holds.
 */
function withoutEndingOn(
  filter: EventFilterGroupInput | null,
  day: string,
): EventFilterGroupInput {
  const ending: EventFilterRuleInput = {
    filterOperator: "HAS_ANY_OF",
    negated: true,
    path: [],
    values: [`end_day_${day.replaceAll("-", "_")}`],
  };

  return {
    combinator: "AND",
    groups: filter === null ? [] : [filter],
    rules: [ending],
  };
}
