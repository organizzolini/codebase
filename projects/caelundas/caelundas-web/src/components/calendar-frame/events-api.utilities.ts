import { print } from "graphql";
import { z } from "zod";

import { TagsDocument } from "../../graphql/generated/operations";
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
  batchedCalendarEventsSchema,
  CACHED_READS,
  CALENDAR_ARGUMENT_SPECS,
  CALENDAR_EVENTS_CACHE,
  CALENDAR_EVENTS_FRAGMENTS,
  DEFAULT_CAELUNDAS_API_URL,
  PENDING_CALENDAR_BATCH,
  responseSchema,
} from "./events-api.constants";

import type {
  FacetFieldsFragment,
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
} from "./events-api.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🌎 Public Functions

/** Reads the span and zone of the whole dataset through `calendarEvents`, or nothing when empty. */
export async function describeDataset(): Promise<EventsDataset | null> {
  const [answer] = await readCalendarEvents([
    {
      pagination: { limit: 1, page: 1 },
      selection: [
        { metric: "events" },
        { metric: "first-start" },
        { metric: "last-start" },
      ],
    },
  ]);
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

/** Reads one page of events through `calendarEvents`, once per query. */
export async function findEventPage(
  query: EventsReadQuery & { page: PageQuery },
): Promise<EventPageRead> {
  const [answer] = await readCalendarEvents([
    toCalendarEventsInput({ ...query, grouping: undefined }),
  ]);

  if (!answer?.eventPage) {
    throw new Error("Missing eventPage in calendarEvents response.");
  }

  return answer.eventPage;
}

/** Reads tag roots and their tags through `tags`, counting events in `days` or across all events. */
export async function findFacets(
  days?: readonly [string, string],
): Promise<FacetFieldsFragment[]> {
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
  );

  return tags;
}

/** Flushes the active microtask batch as one aliased `calendarEvents` GraphQL HTTP POST request. */
export async function flushPendingBatch(): Promise<
  Record<string, CalendarEventsRead>
> {
  const batch = PENDING_CALENDAR_BATCH.current;

  PENDING_CALENDAR_BATCH.current = undefined;

  if (batch === undefined || batch.selections.length === 0) {
    return {};
  }

  const header =
    batch.declarations.length === 0
      ? "query CalendarEvents"
      : `query CalendarEvents(${batch.declarations.join(", ")})`;
  const environment: Record<string, unknown> = import.meta.env;
  const response = await fetch(
    z
      .string()
      .min(1)
      .catch(DEFAULT_CAELUNDAS_API_URL)
      .parse(environment["VITE_CAELUNDAS_API_URL"]),
    {
      body: JSON.stringify({
        query: `${header} {\n${batch.selections.join("\n")}\n}\n\n${CALENDAR_EVENTS_FRAGMENTS}`,
        variables: batch.variables,
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    },
  );
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new Error(body.errors[0].message);
  }

  const resolved: Record<string, CalendarEventsRead> = {};

  for (const [alias, raw] of Object.entries(
    batchedCalendarEventsSchema.parse(body.data),
  )) {
    resolved[alias] = mapCalendarEventsResult(raw);
  }

  return resolved;
}

/** The ids of the columns the table shows: the link's, else the defaults. */
export function getSelectedColumnIds(
  columns: readonly string[] | undefined,
): readonly string[] {
  return columns === undefined || columns.length === 0
    ? DEFAULT_COLUMN_IDS
    : columns;
}

/** Runs a typed GraphQL operation at `VITE_CAELUNDAS_API_URL`, throwing the first error the API reports. */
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

/** Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP request, coalescing microtask calls and caching answers. */
export async function readCalendarEvents(
  calls: readonly CalendarEventsCall[],
): Promise<CalendarEventsRead[]> {
  if (calls.length === 0) {
    return [];
  }

  const resolved: Promise<CalendarEventsRead>[] = [];

  for (const call of calls) {
    const key = JSON.stringify([
      call.filtering,
      call.grouping,
      call.pagination,
      call.selection,
      call.sorting,
    ]);
    let entry = CALENDAR_EVENTS_CACHE.get(key);

    if (entry === undefined) {
      const batch = (PENDING_CALENDAR_BATCH.current ??= {
        declarations: [],
        promise: Promise.resolve().then(flushPendingBatch),
        selections: [],
        variables: {},
      });
      const target: { key: string; promise?: Promise<CalendarEventsRead> } = {
        key,
      };

      entry = readBatchAlias(
        batch.promise,
        appendBatchCall(batch, call),
        target,
      );
      target.promise = entry;
    }

    keepInCache(
      key,
      entry,
      Math.max(
        calls.length,
        PENDING_CALENDAR_BATCH.current?.selections.length ?? 0,
      ),
    );
    resolved.push(entry);
  }

  return Promise.all(resolved);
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

/** Appends one aliased `calendarEvents` call to the pending microtask batch and returns its index. */
function appendBatchCall(
  batch: NonNullable<typeof PENDING_CALENDAR_BATCH.current>,
  call: CalendarEventsCall,
): number {
  const index = batch.selections.length;
  const args: string[] = [];

  for (const [name, graphQlType] of CALENDAR_ARGUMENT_SPECS) {
    const value = call[name];

    if (value !== undefined && value !== null) {
      const variableName = `${name}${String(index)}`;

      batch.declarations.push(`$${variableName}: ${graphQlType}`);
      args.push(`${name}: $${variableName}`);
      batch.variables[variableName] = value;
    }
  }

  batch.selections.push(
    `  c${String(index)}: calendarEvents${args.length === 0 ? "" : `(${args.join(", ")})`} {\n    ...CalendarEventsResultFields\n  }`,
  );

  return index;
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

/** Moves a key to the end of the cache and evicts the oldest past the limit. */
function keepInCache(
  key: string,
  value: Promise<CalendarEventsRead>,
  batchLength: number,
): void {
  const capacity = Math.max(CACHED_READS, batchLength);

  CALENDAR_EVENTS_CACHE.delete(key);
  CALENDAR_EVENTS_CACHE.set(key, value);

  for (const oldest of CALENDAR_EVENTS_CACHE.keys()) {
    if (CALENDAR_EVENTS_CACHE.size <= capacity) {
      break;
    }

    CALENDAR_EVENTS_CACHE.delete(oldest);
  }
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

/** Extracts one alias answer from a batched `calendarEvents` response. */
async function readBatchAlias(
  batchPromise: Promise<Record<string, CalendarEventsRead>>,
  index: number,
  target: { key: string; promise?: Promise<CalendarEventsRead> },
): Promise<CalendarEventsRead> {
  try {
    const batch = await batchPromise;
    const entry = batch[`c${String(index)}`];

    if (entry === undefined) {
      throw new Error(`Missing calendarEvents result for c${String(index)}.`);
    }

    return entry;
  } catch (error) {
    if (CALENDAR_EVENTS_CACHE.get(target.key) === target.promise) {
      CALENDAR_EVENTS_CACHE.delete(target.key);
    }

    throw error;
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
