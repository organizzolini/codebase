import { z } from "zod";

import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import {
  API_KEYS,
  METRIC_SLUGS,
} from "../../../../../query-bar/components/sort-strip/sort-strip.constants";
import {
  batchedCalendarEventsSchema,
  CACHED_READS,
  CALENDAR_ARGUMENT_SPECS,
  CALENDAR_EVENT_COLUMNS,
  CALENDAR_EVENTS_CACHE,
  CALENDAR_EVENTS_FRAGMENTS,
  CALENDAR_NON_TAG_COLUMNS,
  DEFAULT_CAELUNDAS_API_URL,
  LEGACY_DURING_PREFIX,
  LEGACY_END_PREFIX,
  responseSchema,
} from "../../events-api.constants";
import { toEventPageRead, toEventRecord } from "../../events-api.utilities";

import type {
  CalendarEventsResultFieldsFragment,
  EventFilterGroupInput,
  EventFilterRuleInput,
  FilterItemInput,
  PaginationInput,
  SelectionItemInput,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  CalendarEventsCall,
  CalendarEventsInputQuery,
  CalendarEventsRead,
  CalendarEventsVariables,
} from "../../events-api.types";

// 🌎 Public Functions

/**
 * Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP
 * request, caching and returning answers in call order.
 */
export async function readCalendarEvents(
  calls: readonly CalendarEventsCall[],
): Promise<CalendarEventsRead[]> {
  if (calls.length === 0) {
    return [];
  }

  const uncached: { call: CalendarEventsCall; key: string }[] = [];
  const uncachedIndexByKey = new Map<string, number>();
  const slots: ({ cached: Promise<CalendarEventsRead> } | { index: number })[] =
    [];

  for (const call of calls) {
    slots.push(
      planCallSlot(call, {
        batchLength: calls.length,
        uncached,
        uncachedIndexByKey,
      }),
    );
  }

  const batchEntries = startUncachedBatch(uncached, calls.length);
  const resolved: Promise<CalendarEventsRead>[] = [];

  for (const slot of slots) {
    resolved.push(
      ("cached" in slot ? slot.cached : batchEntries[slot.index]) ??
        Promise.reject(new Error("Missing batched calendarEvents promise.")),
    );
  }

  return Promise.all(resolved);
}

/**
 * Turns the strips' state into the five `calendarEvents` variables.
 */
export function toCalendarEventsInput(
  query: CalendarEventsInputQuery,
): CalendarEventsVariables {
  const filtering = toFiltering(query.days, query.filter);
  const grouping = toGrouping(query.grouping);
  const sortLevels = query.sort ?? [];
  const sorting =
    sortLevels.length === 0
      ? undefined
      : sortLevels.map((level) => toSortLevel(level));
  const selection = toSelection(query);
  const pagination = toPagination(query);

  return {
    ...(filtering === undefined ? {} : { filtering }),
    ...(grouping === undefined ? {} : { grouping }),
    ...(pagination === undefined ? {} : { pagination }),
    ...(selection === undefined ? {} : { selection }),
    ...(sorting === undefined ? {} : { sorting }),
  };
}

// 🔏 Private Functions

/** Appends deduplicated items built from `rawValues` to `items`. */
function appendSelectionItems(
  rawValues: null | readonly string[] | undefined,
  toItem: (value: string) => SelectionItemInput | undefined,
  items: SelectionItemInput[],
): void {
  for (const value of new Set(rawValues)) {
    const item = toItem(value);

    if (item !== undefined) {
      items.push(item);
    }
  }
}

/** Builds one aliased GraphQL document and combined variables for a batch. */
function buildBatchDocument(
  batch: readonly { call: CalendarEventsCall; key: string }[],
): { query: string; variables: Record<string, unknown> } {
  const declarations: string[] = [];
  const selections: string[] = [];
  const variables: Record<string, unknown> = {};

  for (const [index, { call }] of batch.entries()) {
    const args: string[] = [];

    for (const [name, graphQlType] of CALENDAR_ARGUMENT_SPECS) {
      const value = call[name];

      if (value !== undefined && value !== null) {
        const variableName = `${name}${String(index)}`;

        declarations.push(`$${variableName}: ${graphQlType}`);
        args.push(`${name}: $${variableName}`);
        variables[variableName] = value;
      }
    }

    selections.push(
      `  c${String(index)}: calendarEvents${args.length === 0 ? "" : `(${args.join(", ")})`} {\n    ...CalendarEventsResultFields\n  }`,
    );
  }

  const header =
    declarations.length === 0
      ? "query CalendarEvents"
      : `query CalendarEvents(${declarations.join(", ")})`;

  return {
    query: `${header} {\n${selections.join("\n")}\n}\n\n${CALENDAR_EVENTS_FRAGMENTS}`,
    variables,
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

/** Collects stripped tag keys from `select.tags` and non-base `extras.columns`. */
function listSelectionTags(query: CalendarEventsInputQuery): string[] {
  const extraTags = (query.extras?.columns ?? []).filter(
    (column) => !CALENDAR_NON_TAG_COLUMNS.has(column),
  );

  return [...(query.select?.tags ?? []), ...extraTags]
    .map((raw) => stripTagPrefix(raw))
    .filter((tag) => tag.length > 0 && tag !== "*");
}

/** Normalizes legacy hyphenated `end-` / `during-` prefixes to underscore form. */
function normalizePeriodPrefix(value: string): string {
  return value.startsWith(LEGACY_END_PREFIX)
    ? `end_${value.slice(LEGACY_END_PREFIX.length)}`
    : value.startsWith(LEGACY_DURING_PREFIX)
      ? `during_${value.slice(LEGACY_DURING_PREFIX.length)}`
      : value;
}

/** Resolves a call's cache slot or queues it into the uncached batch. */
function planCallSlot(
  call: CalendarEventsCall,
  context: Readonly<{
    batchLength: number;
    uncached: { call: CalendarEventsCall; key: string }[];
    uncachedIndexByKey: Map<string, number>;
  }>,
): { cached: Promise<CalendarEventsRead> } | { index: number } {
  const key = JSON.stringify([
    call.filtering,
    call.grouping,
    call.pagination,
    call.selection,
    call.sorting,
  ]);
  const cached = CALENDAR_EVENTS_CACHE.get(key);

  if (cached !== undefined) {
    keepInCache(key, cached, context.batchLength);

    return { cached };
  }

  const existingIndex = context.uncachedIndexByKey.get(key);

  if (existingIndex !== undefined) {
    return { index: existingIndex };
  }

  const index = context.uncached.length;

  context.uncachedIndexByKey.set(key, index);
  context.uncached.push({ call, key });

  return { index };
}

/** Executes the GraphQL HTTP POST request and returns validated aliased data. */
async function postBatchRequest(
  batch: readonly { call: CalendarEventsCall; key: string }[],
): Promise<Record<string, CalendarEventsResultFieldsFragment>> {
  const environment: Record<string, unknown> = import.meta.env;
  const url = z
    .string()
    .min(1)
    .catch(DEFAULT_CAELUNDAS_API_URL)
    .parse(environment["VITE_CAELUNDAS_API_URL"]);
  const response = await fetch(url, {
    body: JSON.stringify(buildBatchDocument(batch)),
    headers: { "content-type": "application/json" },
    method: "POST",
  });
  const body = responseSchema.parse(await response.json());

  if (body.errors?.[0] !== undefined) {
    throw new Error(body.errors[0].message);
  }

  return batchedCalendarEventsSchema.parse(body.data);
}

/** Extracts and maps one alias from the batched GraphQL response. */
async function readBatchAlias(
  batchPromise: Promise<Record<string, CalendarEventsResultFieldsFragment>>,
  index: number,
  target: { key: string; promise?: Promise<CalendarEventsRead> },
): Promise<CalendarEventsRead> {
  try {
    const data = await batchPromise;
    const result = data[`c${String(index)}`];

    if (result === undefined) {
      throw new Error(`Missing calendarEvents result for c${String(index)}.`);
    }

    return toCalendarEventsRead(result);
  } catch (error) {
    if (CALENDAR_EVENTS_CACHE.get(target.key) === target.promise) {
      CALENDAR_EVENTS_CACHE.delete(target.key);
    }

    throw error;
  }
}

/** Starts one HTTP batch for uncached calls and caches every derived promise. */
function startUncachedBatch(
  uncached: readonly { call: CalendarEventsCall; key: string }[],
  batchLength: number,
): Promise<CalendarEventsRead>[] {
  if (uncached.length === 0) {
    return [];
  }

  const batchPromise = postBatchRequest(uncached);
  const promises: Promise<CalendarEventsRead>[] = [];

  // Loops rather than mapping callbacks keep the call stack shallow.
  for (const [index, { key }] of uncached.entries()) {
    const target: { key: string; promise?: Promise<CalendarEventsRead> } = {
      key,
    };
    const entryPromise = readBatchAlias(batchPromise, index, target);

    target.promise = entryPromise;
    keepInCache(key, entryPromise, batchLength);
    promises.push(entryPromise);
  }

  return promises;
}

/** Strips any legacy `tag:` prefix from a field or tag key. */
function stripTagPrefix(value: string): string {
  return value.startsWith(TAG_FIELD_PREFIX)
    ? value.slice(TAG_FIELD_PREFIX.length)
    : value;
}

/** Maps one raw GraphQL result to `CalendarEventsRead`. */
function toCalendarEventsRead(
  raw: CalendarEventsResultFieldsFragment,
): CalendarEventsRead {
  const events: CalendarEventRecord[] = [];

  // A loop rather than a mapping callback keeps the call stack shallow.
  for (const event of raw.eventPage?.nodes ?? []) {
    events.push(toEventRecord(event));
  }

  return {
    eventPage:
      raw.eventPage === null ? null : toEventPageRead(raw.eventPage, events),
    groupPage:
      raw.groupPage === null
        ? null
        : {
            nodes: raw.groupPage.nodes,
            page: {
              ...raw.groupPage.pageInfo,
              total: raw.groupPage.totalCount,
            },
          },
    timezone: raw.timezone,
    values: raw.values,
  };
}

/** Converts `days` and a nested filter tree into top-level AND-ed `FilterItemInput`s. */
function toFiltering(
  days: readonly [string, string] | undefined,
  filter: EventFilterGroupInput | null | undefined,
): FilterItemInput[] | undefined {
  const items: FilterItemInput[] =
    days === undefined
      ? []
      : [
          {
            field: DERIVED_FIELD_IDS.date,
            operator: "BETWEEN",
            values: [...days],
          },
        ];

  if (filter !== null && filter !== undefined) {
    toGroupItems(
      filter.combinator === "AND"
        ? filter
        : { combinator: "AND", groups: [filter] },
      days !== undefined,
      items,
    );
  }

  return items.length === 0 ? undefined : items;
}

/** Converts one `EventFilterRuleInput` into a `FilterItemInput` rule. */
function toFilterRuleItem(rule: EventFilterRuleInput): FilterItemInput {
  const field = toRuleField(rule.path[0]);
  const isLiteral =
    field === DERIVED_FIELD_IDS.text ||
    field === DERIVED_FIELD_IDS.durationMinutes;
  const values = (rule.values ?? []).map((value) =>
    isLiteral ? value : normalizePeriodPrefix(stripTagPrefix(value)),
  );

  return {
    ...(field === undefined ? {} : { field }),
    ...(rule.negated === true ? { negated: true } : {}),
    operator: rule.filterOperator,
    ...(values.length === 0 ? {} : { values }),
  };
}

/** Converts `EventGroupingInput` levels into `string[][]`. */
function toGrouping(
  grouping: CalendarEventsInputQuery["grouping"],
): string[][] | undefined {
  const levels = grouping?.levels ?? [];

  return levels.length === 0
    ? undefined
    : levels.map((level) =>
        (level.tags ?? []).length === 0
          ? [normalizePeriodPrefix(stripTagPrefix(level.parent ?? level.field))]
          : (level.tags ?? []).map((entry) =>
              normalizePeriodPrefix(stripTagPrefix(entry)),
            ),
      );
}

/** Appends a filter group's rules and non-empty child groups to `items`. */
function toGroupItems(
  group: EventFilterGroupInput,
  skipDate: boolean,
  items: FilterItemInput[],
): FilterItemInput[] {
  for (const rule of group.rules ?? []) {
    if (!skipDate || rule.path[0] !== DERIVED_FIELD_IDS.date) {
      items.push(toFilterRuleItem(rule));
    }
  }

  for (const child of group.groups ?? []) {
    const nested = toGroupItems(child, false, []);

    if (nested.length > 0) {
      items.push({ combinator: child.combinator, items: nested });
    }
  }

  return items;
}

/** Converts page / limit fields into `PaginationInput`. */
function toPagination(
  query: CalendarEventsInputQuery,
): PaginationInput | undefined {
  if (typeof query.page === "object") {
    return { limit: query.page.limit, page: query.page.page };
  }

  const raw = query.pagination ?? { limit: query.pageSize, page: query.page };
  const result: PaginationInput = {
    ...(typeof raw.limit === "number" ? { limit: raw.limit } : {}),
    ...(typeof raw.page === "number" ? { page: raw.page } : {}),
  };

  return result.limit === undefined && result.page === undefined
    ? undefined
    : result;
}

/** Normalizes a rule's field path entry into `FilterItemInput.field`. */
function toRuleField(rawField: string | undefined): string | undefined {
  return rawField === undefined ||
    rawField === "" ||
    rawField === ALL_TAGS_FIELD
    ? undefined
    : normalizePeriodPrefix(stripTagPrefix(rawField));
}

/** Converts selected columns, tags, and metric slugs into `SelectionItemInput[]`. */
function toSelection(
  query: CalendarEventsInputQuery,
): SelectionItemInput[] | undefined {
  const items: SelectionItemInput[] = [];

  appendSelectionItems(
    query.select?.columns ?? query.extras?.columns,
    (column) => (CALENDAR_EVENT_COLUMNS.has(column) ? { column } : undefined),
    items,
  );
  appendSelectionItems(listSelectionTags(query), (tag) => ({ tag }), items);
  appendSelectionItems(
    query.metrics ?? query.extras?.metrics,
    (metric) => (metric.length > 0 ? { metric } : undefined),
    items,
  );

  return items.length === 0 ? undefined : items;
}

/** Converts one `QuerySortLevel` into a `SortLevelInput`. */
function toSortLevel(
  level: NonNullable<CalendarEventsInputQuery["sort"]>[number],
): SortLevelInput {
  const metric =
    level.sortKey === "METRIC" ? level.metric : METRIC_SLUGS[level.sortKey];
  const tag = level.sortKey === "TAG" ? level.tag : undefined;

  return {
    ...(typeof metric === "string" ? { metric } : {}),
    ...(level.sortDirection === undefined || level.sortDirection === null
      ? {}
      : { sortDirection: level.sortDirection }),
    sortKey: API_KEYS[level.sortKey],
    ...(typeof tag === "string" && tag.length > 0
      ? { tag: stripTagPrefix(tag) }
      : {}),
  };
}
