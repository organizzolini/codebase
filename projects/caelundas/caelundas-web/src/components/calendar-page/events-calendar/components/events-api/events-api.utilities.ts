import { print } from "graphql";
import { z } from "zod";

import {
  DatasetDocument,
  EventGroupsDocument,
  EventMetricCatalogDocument,
  EventMetricsDocument,
  EventPageDocument,
  EventsDocument,
  FacetsDocument,
  ViewsDocument,
  WindowsDocument,
} from "../../../../../graphql/generated/operations";
import {
  CACHED_READS,
  PAGES_CACHE,
} from "../calendar-loader/calendar-loader.constants";

import {
  API_LAYOUTS,
  API_SCALES,
  DEFAULT_CAELUNDAS_API_URL,
  responseSchema,
} from "./events-api.constants";

import type {
  CalendarEventFieldsFragment,
  EventMetricCatalogQuery,
  EventMetricsInput,
  EventPageQuery,
  FacetsQuery,
  ViewsQuery,
} from "../../../../../graphql/generated/operations";
import type { EventMetricsData } from "../../../../layouts/metrics/metrics.types";
import type {
  CalendarEventRecord,
  EventFacet,
  EventsDataset,
  GroupOrder,
  Period,
} from "../calendar-loader/calendar-records.types";
import type {
  ViewWindows,
  ViewWindowSearch,
} from "../calendar-window/calendar-window.types";
import type {
  EventPageRead,
  EventsReadQuery,
  PageQuery,
} from "./events-api.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/**
 * Reads the span and zone of the whole dataset, or nothing when it is empty.
 */
export async function describeDataset(): Promise<EventsDataset | null> {
  const { dataset } = await queryApi(DatasetDocument, {});

  return dataset === null
    ? null
    : {
        count: dataset.count,
        end: new Date(dataset.end),
        start: new Date(dataset.start),
        timezone: dataset.timezone,
      };
}

/**
 * Reads the ids of the groups of a grouping, in the order a sort gives them.
 */
export async function findEventGroups(
  query: EventsReadQuery,
): Promise<GroupOrder[]> {
  const { eventGroups } = await queryApi(EventGroupsDocument, {
    filter: query.filter ?? null,
    grouping: query.grouping ?? null,
    period: toPeriodInput(query.period),
    sort: query.sort ?? null,
  });

  return eventGroups;
}

/**
 * Reads a period's event metrics, for the whole set and each group, with the previous period's when asked.
 */
export async function findEventMetrics(
  input: EventMetricsInput,
): Promise<EventMetricsData> {
  const { eventMetrics } = await queryApi(EventMetricsDocument, { input });

  return eventMetrics;
}

/**
 * Reads one page of events with its groups and place, once per query.
 */
export async function findEventPage(
  query: EventsReadQuery & { page: PageQuery },
): Promise<EventPageRead> {
  const key = JSON.stringify(query);
  // Kept without a callback, so the call stack beneath a page read stays short.
  const read =
    getKeptPage(key) ??
    queryApi(EventPageDocument, {
      filter: query.filter ?? null,
      grouping: query.grouping ?? null,
      page: query.page,
      period: toPeriodInput(query.period),
      select: query.select ?? null,
      sort: query.sort ?? null,
    });

  keepPage(key, read);
  void forgetFailedPage(key, read);

  const { eventPage } = await read;
  const events: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of eventPage.events) {
    events.push(toEventRecord(event));
  }

  return {
    events,
    groupOrder: eventPage.groups,
    page: { ...eventPage.page, total: eventPage.total },
  };
}

/**
 * Reads the events overlapping a period and matching a filter, each with its
 * group keys.
 */
export async function findEvents(
  query: EventsReadQuery,
): Promise<CalendarEventRecord[]> {
  const { events } = await queryApi(EventsDocument, {
    filter: query.filter ?? null,
    grouping: query.grouping ?? null,
    period: toPeriodInput(query.period),
    select: query.select ?? null,
    sort: query.sort ?? null,
  });

  const records: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const event of events) {
    records.push(toEventRecord(event));
  }

  return records;
}

/**
 * Reads every tag root and the tags beneath it, each counting the events
 * that overlap the period, or every event without one.
 */
export async function findFacets(period?: Period): Promise<EventFacet[]> {
  const { facets }: FacetsQuery = await queryApi(FacetsDocument, {
    period: period === undefined ? null : toPeriodInput(period),
  });

  return facets;
}

/**
 * Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
 */
export async function findMetricCatalog(): Promise<
  EventMetricCatalogQuery["eventMetricCatalog"]
> {
  const { eventMetricCatalog } = await queryApi(EventMetricCatalogDocument, {});

  return eventMetricCatalog;
}

/**
 * Reads the named filters the calendar offers, resolved to the tags of the
 * data, and the one it opens on.
 */
export async function findViews(): Promise<ViewsQuery> {
  return queryApi(ViewsDocument, {});
}

/**
 * Reads the days a view shows around a day, and the period of events to read
 * for them, a day wider either side.
 */
export async function findViewWindows(
  search: ViewWindowSearch,
): Promise<ViewWindows> {
  const { windows } = await queryApi(WindowsDocument, {
    agendaDays: search.agendaDays ?? null,
    anchor: search.anchor.toISOString(),
    layout: search.view === undefined ? null : API_LAYOUTS[search.view],
    scale: search.scale === undefined ? null : API_SCALES[search.scale],
  });

  return {
    read: {
      end: new Date(windows.read.end),
      start: new Date(windows.read.start),
    },
    visible: {
      end: new Date(windows.visible.end),
      start: new Date(windows.visible.start),
    },
  };
}

/**
 * Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the
 * first error the API reports.
 */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): Promise<TResult> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new Error(body.errors[0].message);
  }

  return z.custom<TResult>().parse(body.data);
}

// 🔏 Private Functions

/**
 * Drops a page read that failed, so a retry asks the API again.
 */
async function forgetFailedPage(
  key: string,
  read: Promise<EventPageQuery>,
): Promise<void> {
  try {
    await read;
  } catch {
    // A later read of the key stays.
    if (PAGES_CACHE.get(key) === read) {
      PAGES_CACHE.delete(key);
    }
  }
}

/**
 * The page read kept for a query, if any.
 */
function getKeptPage(key: string): Promise<EventPageQuery> | undefined {
  return PAGES_CACHE.get(key);
}

/**
 * Keeps a page read as the most recent, dropping the oldest past the limit.
 */
function keepPage(key: string, read: Promise<EventPageQuery>): void {
  PAGES_CACHE.delete(key);
  PAGES_CACHE.set(key, read);

  for (const oldest of PAGES_CACHE.keys()) {
    if (PAGES_CACHE.size <= CACHED_READS) {
      break;
    }

    PAGES_CACHE.delete(oldest);
  }
}

/**
 * Maps an event the API answered to the calendar's record, reading its
 * instants as dates.
 */
function toEventRecord(
  event: CalendarEventFieldsFragment,
): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: event.durationMinutes ?? 0,
    end: new Date(event.end),
    groups: event.groups,
    id: event.id,
    name: event.name ?? "",
    note: event.note,
    start: new Date(event.start),
    tags: event.tags,
    timezone: event.timezone,
  };
}

/**
 * Writes a period as the API's input.
 */
function toPeriodInput(period: Period): { end: string; start: string } {
  return {
    end: period.end.toISOString(),
    start: period.start.toISOString(),
  };
}
