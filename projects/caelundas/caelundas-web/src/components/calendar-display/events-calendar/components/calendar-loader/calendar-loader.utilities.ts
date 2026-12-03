import { toEventFilterInput } from "../../../../calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities";
import { toPreset } from "../../../../calendar-query/calendar-filters/components/presets/presets.utilities";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { toEventGroupingInput } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-group-input.utilities";
import { parseCalendarDate } from "../calendar-window/calendar-window.utilities";
import {
  describeDataset,
  findEvents,
  findFacets,
  findViews,
  findViewWindows,
} from "../events-api/events-api.utilities";
import { isMetricLayout } from "../layout-names/layout-names.utilities";

import {
  CACHED_READS,
  CONSTANTS_CACHE,
  EVENTS_CACHE,
  FACETS_CACHE,
} from "./calendar-loader.constants";

import type { CalendarSearch } from "../../../../../hooks/use-calendar-search/calendar-search.types";
import type { EventFilterQuery } from "../../../../calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "../../../../calendar-query/calendar-filters/components/presets/presets.types";
import type { EventGroupLevel } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarData, CalendarEmptiness } from "./calendar-loader.types";
import type {
  CalendarEventRecord,
  EventFacet,
  EventsDataset,
  Period,
} from "./calendar-records.types";

/**
 * Reads the events in the view's period, plus a buffer, that pass the filter.
 * Reads are cached by period and filter.
 */
export async function loadCalendar(
  search: CalendarSearch,
): Promise<CalendarData> {
  const { anchor, read, visible } = await resolveWindows(search);
  // The facets are read for the visible days, and the grouping is resolved
  // against them, so a later load waits on nothing here.
  const { dataset, defaultFilter, facets, presets } = await readBasics(visible);
  const effectiveFilter = search.filter ?? defaultFilter;
  const filter = toEventFilterInput(effectiveFilter);
  const grouping = resolveGrouping(search, facets);
  const query = {
    filter,
    grouping: toQueriedGrouping(search, grouping),
    period: read,
  };
  const events = await readCached(
    EVENTS_CACHE,
    JSON.stringify(query),
    async () => findEvents(query),
  );
  const emptiness = await describeEmptiness({
    dataset,
    events,
    filtered: filter !== null,
    period: read,
    visible,
  });

  return {
    anchor,
    dataset,
    emptiness,
    events,
    facets,
    filter: effectiveFilter,
    filtered: filter !== null,
    grouping,
    period: read,
    presets,
  };
}

/**
 * Explains why the view's days hold no events. A second query runs only when
 * a filter emptied them.
 */
async function describeEmptiness(data: {
  dataset: EventsDataset | null;
  events: readonly CalendarEventRecord[];
  filtered: boolean;
  period: Period;
  visible: Period;
}): Promise<CalendarEmptiness | null> {
  const { dataset, events, filtered, period, visible } = data;

  if (events.some((event) => isShown(event, visible))) {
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

  const everything = { period };
  const unfiltered = await readCached(
    EVENTS_CACHE,
    JSON.stringify(everything),
    async () => findEvents(everything),
  );

  return unfiltered.some((event) => isShown(event, visible))
    ? { kind: "filter" }
    : { kind: "match" };
}

/**
 * Whether an event overlaps the days a view shows.
 */
function isShown(event: CalendarEventRecord, visible: Period): boolean {
  return event.start < visible.end && event.end >= visible.start;
}

/**
 * Reads the view's facets, plus the dataset and presets, which hold for any
 * period.
 */
async function readBasics(visible: Period): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  facets: EventFacet[];
  presets: ResolvedPreset[];
}> {
  const [facets, constants] = await Promise.all([
    readCached(
      FACETS_CACHE,
      `${visible.start.toISOString()}|${visible.end.toISOString()}`,
      async () => findFacets(visible),
    ),
    readCached(CONSTANTS_CACHE, "constants", readConstants),
  ]);

  return { ...constants, facets };
}

/**
 * Answers a read from a promise cache, keeping the most recent. A failed read
 * is forgotten, so Retry reads again.
 */
async function readCached<TValue>(
  cache: Map<string, Promise<TValue>>,
  key: string,
  read: () => Promise<TValue>,
): Promise<TValue> {
  let value = cache.get(key);

  if (value === undefined) {
    value = read();
    value.catch(() => {
      cache.delete(key);
    });
  } else {
    // Moved to the back, so the least recently read goes first.
    cache.delete(key);
  }

  cache.set(key, value);

  for (const oldest of cache.keys()) {
    if (cache.size <= CACHED_READS) {
      break;
    }

    cache.delete(oldest);
  }

  return value;
}

/**
 * Reads the dataset and the presets, with the default one's filter, which the
 * API resolved against the data.
 */
async function readConstants(): Promise<{
  dataset: EventsDataset | null;
  defaultFilter: EventFilterQuery | undefined;
  presets: ResolvedPreset[];
}> {
  const [dataset, { defaultView, views: found }] = await Promise.all([
    describeDataset(),
    findViews(),
  ]);
  const presets: ResolvedPreset[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const preset of found) {
    presets.push(toPreset(preset));
  }

  return {
    dataset,
    defaultFilter:
      defaultView === null ? undefined : toPreset(defaultView).filter,
    presets,
  };
}

/**
 * The grouping for any view, kept to the fields the data has, the default's
 * every tag root when the link leaves none.
 */
function resolveGrouping(
  search: CalendarSearch,
  facets: readonly EventFacet[],
): EventGroupLevel[] {
  const fields = createEventGroupFields(facets);
  const resolved = resolveEventGrouping(search.group ?? [], fields);

  return resolved.length === 0 ? [...getDefaultGrouping(fields)] : resolved;
}

/**
 * The day the search anchors on, today without one, and the period the view
 * shows around it, with the buffer read beyond it.
 */
async function resolveWindows(search: CalendarSearch): Promise<{
  anchor: Date;
  read: Period;
  visible: Period;
}> {
  const anchor = parseCalendarDate(search.date, new Date());

  return {
    anchor,
    ...(await findViewWindows({
      agendaDays: search["layout.days"],
      anchor,
      scale: search["layout.scale"],
      view: search.layout,
    })),
  };
}

/**
 * The grouping the API reads: the default's first root alone on the month, week and day, which only color by it.
 */
function toQueriedGrouping(
  search: CalendarSearch,
  grouping: readonly EventGroupLevel[],
): ReturnType<typeof toEventGroupingInput> {
  const isSectioned =
    search.layout === "timeline" ||
    search.layout === "table" ||
    isMetricLayout(search.layout);

  return toEventGroupingInput(
    search.group === undefined && search.layout !== undefined && !isSectioned
      ? grouping.slice(0, 1)
      : grouping,
  );
}
