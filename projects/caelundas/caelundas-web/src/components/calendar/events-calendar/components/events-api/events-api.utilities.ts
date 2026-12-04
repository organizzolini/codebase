import { print } from "graphql";
import { z } from "zod";

import {
  DatasetDocument,
  EventGroupsDocument,
  EventPageDocument,
  FacetsDocument,
  MetricCatalogDocument,
  MetricsDocument,
  ViewsDocument,
} from "../../../../../graphql/generated/operations";
import { withDateRule } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import {
  CACHED_READS,
  PAGES_CACHE,
} from "../calendar-loader/calendar-loader.constants";

import {
  DEFAULT_CAELUNDAS_API_URL,
  responseSchema,
} from "./events-api.constants";

import type {
  CalendarEventFieldsFragment,
  EventPageQuery,
  FacetFieldsFragment,
  FacetsQuery,
  MetricCatalogQuery,
  MetricsInput,
  ViewsQuery,
} from "../../../../../graphql/generated/operations";
import type { MetricsData } from "../../../../layouts/metrics/metrics.types";
import type {
  CalendarEventRecord,
  EventsDataset,
  GroupOrder,
} from "../calendar-loader/calendar-records.types";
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
    filter: withDateRule(query.filter ?? null, query.days),
    grouping: query.grouping ?? null,
    sort: query.sort ?? null,
  });

  return eventGroups;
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
      filter: withDateRule(query.filter ?? null, query.days),
      grouping: query.grouping ?? null,
      page: query.page,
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
 * Reads every tag root and the tags beneath it, each counting the events
 * that meet the date rule, or every event without days.
 */
export async function findFacets(
  days?: readonly [string, string],
): Promise<FacetFieldsFragment[]> {
  const { facets }: FacetsQuery = await queryApi(FacetsDocument, {
    filter: days === undefined ? null : withDateRule(null, days),
  });

  return facets;
}

/**
 * Reads the catalog of metrics the API measures: what each is called, shows, measures and how it adds up.
 */
export async function findMetricCatalog(): Promise<
  MetricCatalogQuery["metricCatalog"]
> {
  const { metricCatalog } = await queryApi(MetricCatalogDocument, {});

  return metricCatalog;
}

/**
 * Reads a period's event metrics, for the whole set and each group, with the previous period's when asked.
 */
export async function findMetrics(input: MetricsInput): Promise<MetricsData> {
  const { metrics } = await queryApi(MetricsDocument, { input });

  return metrics;
}

/**
 * Reads the named filters the calendar offers, resolved to the tags of the
 * data, and the one it opens on.
 */
export async function findViews(): Promise<ViewsQuery> {
  return queryApi(ViewsDocument, {});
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
