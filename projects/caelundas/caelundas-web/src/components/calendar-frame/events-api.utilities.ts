import { noop, QueryClient, QueryObserver } from "@tanstack/react-query";
import { print } from "graphql";
import { z } from "zod";

import {
  CalendarEventsDocument,
  MetricsDocument,
  TagsDocument,
} from "../../graphql/generated/operations";
import {
  mapCalendarEventsResult,
  toCalendarEventsInput,
} from "../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import {
  BASE_COLUMNS,
  DEFAULT_COLUMN_IDS,
} from "../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { DATE_FIELD } from "../query-bar/query-string.constants";

import {
  calendarEventsSchema,
  DEFAULT_CAELUNDAS_API_URL,
  KEPT_READ_MILLISECONDS,
  MAXIMUM_RETRIES,
  responseSchema,
  UNAVAILABLE_STATUSES,
} from "./events-api.constants";

import type {
  FacetFieldsFragment,
  MetricsQuery,
  TagsQuery,
} from "../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  CalendarEventsRead,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventPageRead,
  EventsDataset,
  EventSelectionInput,
  EventsReadQuery,
  FilterRule,
  PageQuery,
  ReadOptions,
} from "./events-api.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/** One `calendarEvents` call, keyed by what it sends. */
export function calendarEventsOptions(
  call: CalendarEventsCall,
): ReadOptions<CalendarEventsRead> {
  return {
    queryFn: async ({ signal }): Promise<CalendarEventsRead> => {
      const { calendarEvents } = await queryApi(CalendarEventsDocument, call, {
        schema: calendarEventsSchema,
        signal,
      });

      return mapCalendarEventsResult(calendarEvents);
    },
    queryKey: ["calendarEvents", call],
  };
}

/** Makes the client that keeps each read, shares those in flight and retries what may pass. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: KEPT_READ_MILLISECONDS,
        // A browser calling itself offline still sends, so the read fails and Retry shows.
        networkMode: "always",
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: isRetried,
        staleTime: Number.POSITIVE_INFINITY,
      },
    },
  });
}

/** Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when empty. */
export async function describeDataset(
  client: QueryClient,
  signal?: AbortSignal,
): Promise<EventsDataset | null> {
  const [answer] = await readCalendarEvents(
    client,
    [
      {
        pagination: { page: 1, size: 1 },
        selection: ["events", "first-start", "last-start"],
      },
    ],
    signal,
  );
  const values = new Map(
    answer?.values.map((item) => [item.metric, item.value]),
  );
  const count = values.get("events");
  const firstStart = values.get("first-start");
  const lastStart = values.get("last-start");

  return answer &&
    typeof count === "number" &&
    count > 0 &&
    typeof firstStart === "number" &&
    typeof lastStart === "number"
    ? {
        count,
        end: new Date(lastStart),
        start: new Date(firstStart),
        timezone: answer.timezone,
      }
    : null;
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

/** Reads tag roots and their tags through `tags`, counting events in `days` or across all events. */
export async function findFacets(
  client: QueryClient,
  days?: readonly [string, string],
  signal?: AbortSignal,
): Promise<FacetFieldsFragment[]> {
  return readShared(client, facetsOptions(days), signal);
}

/** The ids of the columns the table shows: the link's, else the defaults. */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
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

/** Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports, else what its status says. */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read: Readonly<{ schema?: z.ZodType<TResult>; signal?: AbortSignal }> = {},
): Promise<TResult> {
  // What is left of `read` goes to `fetch`: its signal.
  const { schema = z.custom<TResult>(), ...init } = read;
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    ...init,
    body: JSON.stringify({ query: print(document), variables }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });

  const { data, message } = responseSchema.parse(await response.text());

  if (response.ok && message === undefined && data !== undefined) {
    return schema.parse(data);
  }

  throw new Error(
    message ??
      (UNAVAILABLE_STATUSES.has(response.status)
        ? `The calendar service is unavailable (${response.status}). It may be restarting — try again in a moment.`
        : `The calendar service did not answer as expected (${response.status}).`),
    { cause: response },
  );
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

/** Writes the link's rules as the reads' filter, leaving out its days and unfinished rules; none answers `null`. */
export function toEventFilterInput(
  filter: readonly FilterRule[] | undefined,
): EventFilterGroupInput | null {
  const rules: EventFilterRuleInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { field, operator, values } of filter ?? []) {
    if (field !== DATE_FIELD && values.length > 0) {
      rules.push({
        filterOperator: operator,
        path: [field],
        values: [...values],
      });
    }
  }

  return rules.length === 0 ? null : { combinator: "AND", rules };
}

/** The table's selection: the columns shown and, unless colors read every tag, the tags beneath the tag columns shown. */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
  unknown: readonly string[] = [],
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  // With colors on every tag is read, so only a name the API is to refuse is selected.
  return isColored
    ? { columns: chosen, ...(unknown.length > 0 && { tags: [...unknown] }) }
    : { columns: chosen, tags: selected.filter((id) => !baseIds.has(id)) };
}

// 🔏 Private Functions

/** The tags, counted over `days` or across all events. */
function facetsOptions(
  days?: readonly [string, string],
): ReadOptions<FacetFieldsFragment[]> {
  return {
    queryFn: async ({ signal }): Promise<FacetFieldsFragment[]> => {
      const { tags }: TagsQuery = await queryApi(
        TagsDocument,
        days === undefined
          ? {}
          : {
              filtering: [
                {
                  field: DATE_FIELD,
                  operator: "BETWEEN",
                  values: [...days],
                },
              ],
            },
        { signal },
      );

      return tags;
    },
    queryKey: ["tags", days],
  };
}

/** Whether to send again: a network failure or a server error, never what the API reports. */
function isRetried(failureCount: number, error: Error): boolean {
  return (
    failureCount < MAXIMUM_RETRIES &&
    (error instanceof TypeError ||
      (error.cause instanceof Response && error.cause.status >= 500))
  );
}
