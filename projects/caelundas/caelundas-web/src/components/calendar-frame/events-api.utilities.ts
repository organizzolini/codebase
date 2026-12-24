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
import {
  DERIVED_FIELD_IDS,
  FILTER_OPERATORS,
  RANGE_OPERATORS,
  TAG_FIELD_PREFIX,
} from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";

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
  EventFilterNode,
  EventFilterRule,
  EventFilterValue,
} from "../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  CalendarEventsCall,
  CalendarEventsRead,
  EventFilterGroupInput,
  EventFilterRuleInput,
  EventGroupingInput,
  EventGroupLevelInput,
  EventPageRead,
  EventsDataset,
  EventSelectionInput,
  EventsReadQuery,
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

/** Writes the filter tree as the API's filter input, leaving out unfinished rules and empty groups; an empty tree answers `null`. */
export function toEventFilterInput(
  node: EventFilterNode | undefined,
  knownTags?: ReadonlySet<string>,
): EventFilterGroupInput | null {
  if (node === undefined) {
    return null;
  }

  if (node.type === "rule") {
    const rule = toRuleInput(node, knownTags);

    return rule === null ? null : { combinator: "AND", rules: [rule] };
  }

  const groups: EventFilterGroupInput[] = [];
  const rules: EventFilterRuleInput[] = [];

  // Loops rather than mapping callbacks, which would count as one more frame
  // on every nested group's call stack.
  for (const child of node.rules) {
    if (child.type === "group") {
      pushWritten(groups, toEventFilterInput(child, knownTags));
    } else {
      pushWritten(rules, toRuleInput(child, knownTags));
    }
  }

  return joinInputs(node.combinator === "or" ? "OR" : "AND", groups, rules);
}

/** Writes the grouping as the API's grouping input, or `null` when there is none. */
export function toEventGroupingInput(
  grouping: readonly EventGroupLevelInput[],
): EventGroupingInput | null {
  if (grouping.length === 0) {
    return null;
  }

  const levels: EventGroupLevelInput[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { depth, field, parent, tags } of grouping) {
    const picked = tags ?? [];

    levels.push({
      ...(depth === undefined ? {} : { depth }),
      field,
      ...(parent === undefined ? {} : { parent }),
      ...(picked.length === 0 ? {} : { tags: [...picked] }),
    });
  }

  return { levels };
}

/** The table's selection: the columns shown and, unless colors read every tag, the tags beneath the tag columns shown. */
export function toEventSelectInput(
  columns: readonly string[] | undefined,
  isColored: boolean,
): EventSelectionInput {
  const selected = getSelectedColumnIds(columns);
  const baseIds = new Set<string>(BASE_COLUMNS.map((column) => column.id));
  const chosen = selected.filter((id) => baseIds.has(id));

  return isColored
    ? { columns: chosen }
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
                  field: DERIVED_FIELD_IDS.date,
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

/** Joins written groups and rules under a combinator, leaving out the empty list, or answers `null` when both are. */
function joinInputs(
  combinator: EventFilterGroupInput["combinator"],
  groups: readonly EventFilterGroupInput[],
  rules: readonly EventFilterRuleInput[],
): EventFilterGroupInput | null {
  if (groups.length + rules.length === 0) {
    return null;
  }

  return {
    combinator,
    ...(groups.length === 0 ? {} : { groups: [...groups] }),
    ...(rules.length === 0 ? {} : { rules: [...rules] }),
  };
}

/** Adds what was written to a list, unless nothing was. */
function pushWritten<TWritten>(
  list: TWritten[],
  written: null | TWritten,
): void {
  if (written !== null) {
    list.push(written);
  }
}

/** Reconciles a written rule whose tag root is absent from `knownTags` so the API preserves exact match semantics. */
function reconcileRuleInput(
  written: EventFilterRuleInput,
  knownTags?: ReadonlySet<string>,
): EventFilterRuleInput {
  const first = written.path[0] ?? "";

  if (knownTags === undefined || !first.startsWith(TAG_FIELD_PREFIX)) {
    return written;
  }

  const rootKey = first.slice(TAG_FIELD_PREFIX.length);

  if (knownTags.has(rootKey)) {
    return written;
  }

  if (/^(?:HAS|IS)_(?:ALL|ANY|NONE)_OF$/u.test(written.filterOperator)) {
    return { ...written, path: [] };
  }

  return {
    ...written,
    filterOperator: /^(?:NEQ|NOT_BETWEEN)$/u.test(written.filterOperator)
      ? "IS_NONE_OF"
      : "IS_ANY_OF",
    path: [],
    values: [rootKey],
  };
}

/** Writes one rule, or answers `null` while it is not finished: a range needs both ends. */
function toRuleInput(
  rule: EventFilterRule,
  knownTags?: ReadonlySet<string>,
): EventFilterRuleInput | null {
  const values = toRuleValues(rule.value);
  const filterOperator = Object.hasOwn(FILTER_OPERATORS, rule.operator)
    ? FILTER_OPERATORS[rule.operator]
    : undefined;

  if (
    filterOperator === undefined ||
    rule.path.length === 0 ||
    values.length === 0 ||
    (RANGE_OPERATORS.has(rule.operator) && values.length !== 2)
  ) {
    return null;
  }

  return reconcileRuleInput(
    {
      ...(rule.negated === true ? { negated: true } : {}),
      filterOperator,
      path: [...rule.path],
      values,
    },
    knownTags,
  );
}

/** Writes the values a rule holds as text, dropping the empty ones. */
function toRuleValues(value: EventFilterValue | undefined): string[] {
  const items = Array.isArray(value) ? value : [value];
  const values: string[] = [];

  for (const item of items) {
    if (item !== null && item !== undefined && item !== "") {
      values.push(String(item));
    }
  }

  return values;
}
