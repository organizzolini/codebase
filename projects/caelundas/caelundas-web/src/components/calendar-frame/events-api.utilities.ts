import { noop, QueryObserver } from "@tanstack/react-query";

import { DATE_FIELD } from "@codebase/presentation";

import {
  AttributesDocument,
  CalendarEventsDocument,
  MetricsDocument,
} from "../../graphql/generated/operations";
import {
  mapCalendarEventsResult,
  toCalendarEventsInput,
} from "../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import {
  DERIVED_PERIOD_DESCRIPTIONS,
  DERIVED_PERIOD_ICONS,
  EVENT_TIME_LOOKS,
  PERIODS_BY_SLUG,
} from "../query-bar/hooks/use-group-query/event-groups.constants";

import { calendarEventsSchema, queryApi } from "./events-api.constants";

import type {
  AttributeFieldsFragment,
  AttributesQuery,
  MetricsQuery,
} from "../../graphql/generated/operations";
import type { DerivedPeriodId } from "../query-bar/hooks/use-group-query/event-groups.types";
import type {
  AttributeAnswer,
  CalendarEventsCall,
  CalendarEventsRead,
  EventFieldFragment,
  EventPageRead,
  EventsReadQuery,
  FacetFieldsFragment,
  FacetValueFieldsFragment,
  PageQuery,
  ReadOptions,
} from "./events-api.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** The attributes, counted over `days` or across all events. */
export function attributesOptions(
  days?: readonly [string, string],
): ReadOptions<AttributeAnswer> {
  return {
    queryFn: async ({ signal }): Promise<AttributeAnswer> => {
      const { attributes }: AttributesQuery = await queryApi(
        AttributesDocument,
        days === undefined
          ? {}
          : {
              filtering: {
                root: {
                  condition: {
                    field: DATE_FIELD,
                    operator: "BETWEEN",
                    values: [...days],
                  },
                },
              },
            },
        { signal },
      );

      // Folded once a read, and kept with the rows.
      return {
        attributes: attributes.attributes,
        facets: toFacets(attributes.attributes),
        timezone: attributes.timezone,
      };
    },
    queryKey: ["attributes", days],
  };
}

/** One `calendarEvents` call, keyed by what it asks, and sent in one operation with those alike but for their path. */
export function calendarEventsOptions(
  call: CalendarEventsCall,
): ReadOptions<CalendarEventsRead> {
  return {
    queryFn: async ({ signal }): Promise<CalendarEventsRead> => {
      const { path, ...query } = call.query;
      const {
        calendarEventsByPath: [answer],
      } = await queryApi(
        CalendarEventsDocument,
        { ...call, paths: [path ?? []], query },
        { schema: calendarEventsSchema, signal },
      );

      return mapCalendarEventsResult(answer);
    },
    queryKey: ["calendarEvents", call],
  };
}

/** Reads the rows `attributes` answers, and the facets they fold into, counting events in `days` or across all events. */
export async function findAttributes(
  client: QueryClient,
  days?: readonly [string, string],
  signal?: AbortSignal,
): Promise<AttributeAnswer> {
  return readShared(client, attributesOptions(days), signal);
}

/** Reads one page of events through `calendarEvents`. */
export async function findEventPage(
  client: QueryClient,
  query: EventsReadQuery & { page: PageQuery },
  signal?: AbortSignal,
): Promise<EventPageRead> {
  const [answer] = await readCalendarEvents(
    client,
    [toCalendarEventsInput({ ...query, grouping: undefined })],
    signal,
  );

  if (!answer?.eventPage) {
    throw new Error("Missing eventPage in calendarEvents response.");
  }

  return answer.eventPage;
}

/** Reads attributes and their values through `attributes`, counting events in `days` or across all events. */
export async function findFacets(
  client: QueryClient,
  days?: readonly [string, string],
  signal?: AbortSignal,
): Promise<FacetFieldsFragment[]> {
  const { facets } = await findAttributes(client, days, signal);

  return facets;
}

/** The metric catalog, as `metrics` answers it. */
export function metricCatalogOptions(): ReadOptions<MetricsQuery["metrics"]> {
  return {
    queryFn: async ({ signal }): Promise<MetricsQuery["metrics"]> => {
      const { metrics } = await queryApi(MetricsDocument, {}, { signal });

      return metrics;
    },
    queryKey: ["metrics"],
  };
}

/** Reads each `calendarEvents` call through the client, together. */
export async function readCalendarEvents(
  client: QueryClient,
  calls: readonly CalendarEventsCall[],
  signal?: AbortSignal,
): Promise<CalendarEventsRead[]> {
  const reads: Promise<CalendarEventsRead>[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const call of calls) {
    reads.push(readShared(client, calendarEventsOptions(call), signal));
  }

  return Promise.all(reads);
}

/** Fetches through the client; an abort leaves the query, whose fetch stops when nothing else waits. */
export async function readShared<TData>(
  client: QueryClient,
  options: ReadOptions<TData>,
  signal?: AbortSignal,
): Promise<TData> {
  signal?.throwIfAborted();

  // An observer is what the client counts as waiting on a query.
  const leave = new QueryObserver(client, {
    enabled: false,
    queryKey: options.queryKey,
  }).subscribe(noop);

  signal?.addEventListener("abort", leave);

  try {
    const data = await client.query(options);

    signal?.throwIfAborted();

    return data;
  } catch (error) {
    signal?.throwIfAborted();
    throw error;
  } finally {
    signal?.removeEventListener("abort", leave);
    leave();
  }
}

/** Folds the answer's flat rows into each attribute with its values, then each date's groups. */
export function toFacets(
  rows: readonly AttributeFieldsFragment[],
): FacetFieldsFragment[] {
  const roots = new Set<string>();
  const groupable = new Set<string>();
  const values = new Map<string, FacetValueFieldsFragment[]>();
  const facets: FacetFieldsFragment[] = [];

  // Loops rather than callbacks keep the call stacks shallow. Roots come first, then attributes, then values.
  for (const row of rows) {
    const [parent] = row.parents;

    if (parent === undefined) {
      roots.add(row.slug);
    } else if (!roots.has(parent.slug)) {
      values
        .get(parent.slug)
        ?.push(toFacetValue(row, groupable.has(parent.slug)));
    } else if (isEventAttribute(row)) {
      const list: FacetValueFieldsFragment[] = [];

      values.set(row.slug, list);
      if (row.isGroupable) groupable.add(row.slug);
      facets.push(toFacet(row, list));
    }
  }

  facets.push(...toDateFacets(rows));

  return facets;
}

// 🔏 Private Functions

/** Whether a row is an attribute of an event: one only a filter takes, such as Text, is not. */
function isEventAttribute(row: AttributeFieldsFragment): boolean {
  return (
    row.valueType !== "DATE" &&
    (row.isGroupable || row.isSortable || row.isSelectable)
  );
}

/**
 * A date group: always groupable, never selected or sorted by, nor filtered by.
 */
function toDateFacet(
  eventField: EventFieldFragment,
  { name: periodName, slug: id }: Readonly<{ name: string; slug: string }>,
  period: DerivedPeriodId,
): FacetFieldsFragment {
  const verb = EVENT_TIME_LOOKS[eventField.slug]?.verb;

  return {
    eventField,
    icon: DERIVED_PERIOD_ICONS[period],
    id,
    isDefaultGroup: false,
    isDerived: true,
    isFilterable: false,
    isGroupable: true,
    isSelectable: false,
    isSortable: false,
    name: `${eventField.name} / ${periodName}`,
    note:
      verb === undefined
        ? eventField.note
        : DERIVED_PERIOD_DESCRIPTIONS[period].replace("{verb}", verb),
    period,
    periodName,
    section: null,
    values: [],
  };
}

/** The date groups of the rows that are dates: each step the site can key, in the answer's order. */
function toDateFacets(
  rows: readonly AttributeFieldsFragment[],
): FacetFieldsFragment[] {
  const facets: FacetFieldsFragment[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const row of rows) {
    if (row.valueType !== "DATE") continue;

    const eventField = toEventField(row);

    for (const step of row.groupingSteps) {
      const period = PERIODS_BY_SLUG.get(step.slug);

      if (period !== undefined) {
        facets.push(toDateFacet(eventField, step, period));
      }
    }
  }

  return facets;
}

/** What a row says of a field of the event itself. */
function toEventField(row: AttributeFieldsFragment): EventFieldFragment {
  return {
    icon: row.icon,
    isSelectable: row.isSelectable,
    isSortable: row.isSortable,
    name: row.name,
    note: row.note || null,
    slug: row.slug,
  };
}

/** An attribute's row, holding its values; a stepped one is also a field of the event. */
function toFacet(
  row: AttributeFieldsFragment,
  values: FacetValueFieldsFragment[],
): FacetFieldsFragment {
  const facet = { ...toFacetFields(row), isDerived: false, values };

  // The event's own column and sort stand for it in Select and Sort.
  return row.groupingSteps.length > 0 || row.valueType === "DURATION"
    ? {
        ...facet,
        eventField: toEventField(row),
        isSelectable: false,
        isSortable: false,
      }
    : facet;
}

/** What a field and a value alike take from their row. */
function toFacetFields(
  row: AttributeFieldsFragment,
): Omit<FacetValueFieldsFragment, "count"> {
  return {
    icon: row.icon,
    id: row.slug,
    isDefaultGroup: row.isGroupingDefault,
    isFilterable: row.isFilterable,
    isGroupable: row.isGroupable,
    isSelectable: row.isSelectable,
    isSortable: row.isSortable,
    name: row.name,
    note: row.note || null,
    section: row.section,
  };
}

/** A row in the shape menus read a value in: its attribute groups by it. */
function toFacetValue(
  row: AttributeFieldsFragment,
  isGroupable: boolean,
): FacetValueFieldsFragment {
  return { ...toFacetFields(row), count: row.count ?? 0, isGroupable };
}
