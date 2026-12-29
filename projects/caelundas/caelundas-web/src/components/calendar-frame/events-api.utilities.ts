import { noop, QueryClient, QueryObserver } from "@tanstack/react-query";
import { print } from "graphql";
import { z } from "zod";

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
import { DATE_FIELD } from "../query-bar/query-string.constants";

import {
  BATCH_MILLISECONDS,
  calendarEventsSchema,
  DEFAULT_CAELUNDAS_API_URL,
  KEPT_READ_MILLISECONDS,
  MAXIMUM_BATCH_SIZE,
  MAXIMUM_RETRIES,
  responseSchema,
  UNAVAILABLE_STATUSES,
  WAITING_OPERATIONS,
} from "./events-api.constants";

import type {
  AttributeFieldsFragment,
  AttributesQuery,
  MetricsQuery,
} from "../../graphql/generated/operations";
import type { DerivedPeriodId } from "../query-bar/hooks/use-group-query/event-groups.types";
import type {
  ApiOperation,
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
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/** One `calendarEvents` call, keyed by what it sends, in one request with those made beside it. */
export function calendarEventsOptions(
  call: CalendarEventsCall,
): ReadOptions<CalendarEventsRead> {
  return {
    queryFn: async ({ signal }): Promise<CalendarEventsRead> => {
      const { calendarEvents } = await queryApi(CalendarEventsDocument, call, {
        schema: calendarEventsSchema,
        send: sendTogether,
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

/** Reads the rows `attributes` answers, and the facets they fold into, counting events in `days` or across all events. */
export async function findAttributes(
  client: QueryClient,
  days?: readonly [string, string],
  signal?: AbortSignal,
): Promise<AttributeAnswer> {
  return readShared(client, facetsOptions(days), signal);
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

/** Runs a typed GraphQL operation, alone unless `send` says otherwise, throwing the error it answers. */
export async function queryApi<
  TResult,
  TVariables extends Record<string, unknown>,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  read: Readonly<{
    schema?: z.ZodType<TResult>;
    send?: typeof sendAlone;
    signal?: AbortSignal;
  }> = {},
): Promise<TResult> {
  const { schema = z.custom<TResult>(), send = sendAlone, signal } = read;
  const answer = await send({ query: print(document), variables }, signal);

  if (answer instanceof Error) throw answer;

  return schema.parse(answer);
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

/** The attributes, counted over `days` or across all events. */
function facetsOptions(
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

/** Whether a row is an attribute of an event: one only a filter takes, such as Text, is not. */
function isEventAttribute(row: AttributeFieldsFragment): boolean {
  return (
    row.valueType !== "DATE" &&
    (row.isGroupable || row.isSortable || row.isSelectable)
  );
}

/** Whether to send again: a network failure or a server error, never what the API reports. */
function isRetried(failureCount: number, error: Error): boolean {
  return (
    failureCount < MAXIMUM_RETRIES &&
    (error instanceof TypeError ||
      (error.cause instanceof Response && error.cause.status >= 500))
  );
}

/** Sends operations to `VITE_CAELUNDAS_API_URL` in one request, answering each with its data or its error. */
async function postOperations(
  operations: readonly ApiOperation[],
  signal?: AbortSignal,
): Promise<unknown[]> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify(operations.length === 1 ? operations[0] : operations),
    headers: { "content-type": "application/json" },
    method: "POST",
    signal: signal ?? null,
  });
  const answers = responseSchema.parse(await response.text());

  return operations.map((_operation, at) => {
    const { data, message } = answers[at] ?? {};

    return response.status < 500 && message === undefined && data !== undefined
      ? data
      : new Error(
          message ??
            (UNAVAILABLE_STATUSES.has(response.status)
              ? `The calendar service is unavailable (${response.status}). It may be restarting — try again in a moment.`
              : `The calendar service did not answer as expected (${response.status}).`),
          { cause: response },
        );
  });
}

/** Sends one operation in a request of its own. */
async function sendAlone(
  operation: ApiOperation,
  signal?: AbortSignal,
): Promise<unknown> {
  const [answer] = await postOperations([operation], signal);

  return answer;
}

/** Sends one operation in the request of every other sent at about the same time. */
async function sendTogether(
  operation: ApiOperation,
  signal?: AbortSignal,
): Promise<unknown> {
  // The first timer sends all that wait; the others then find nothing.
  setTimeout(sendWaiting, BATCH_MILLISECONDS);

  return new Promise((resolve) => {
    WAITING_OPERATIONS.push({ operation, resolve, signal });
  });
}

/** Sends the operations waiting, in as few requests as the API takes; a request stops once nothing in it is wanted. */
function sendWaiting(): void {
  // An aborted one goes unanswered: the query client has already rejected its read.
  const wanted = WAITING_OPERATIONS.splice(0).filter(
    ({ signal }) => !signal?.aborted,
  );

  while (wanted.length > 0) {
    const batch = wanted.splice(0, MAXIMUM_BATCH_SIZE);
    const stop = new AbortController();
    const answers = postOperations(
      batch.map(({ operation }) => operation),
      stop.signal,
    );

    for (const [at, { resolve, signal }] of batch.entries()) {
      signal?.addEventListener("abort", () => {
        if (batch.every((sent) => sent.signal?.aborted)) stop.abort();
      });
      resolve(answers.then((answered) => answered[at]));
    }
  }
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
