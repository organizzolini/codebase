import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  API_KEYS,
  METRIC_SLUGS,
} from "../../../../../query-bar/components/sort-strip/sort-strip.constants";
import {
  CACHED_READS,
  CALENDAR_ARGUMENT_SPECS,
  CALENDAR_EVENT_COLUMNS,
  CALENDAR_EVENTS_CACHE,
  CALENDAR_NON_TAG_COLUMNS,
  DAY_MILLISECONDS,
  PENDING_CALENDAR_BATCH,
} from "../../events-api.constants";

import {
  flushPendingBatch,
  readBatchAlias,
} from "./use-open-group-loader.utilities";

import type {
  FilterItemInput,
  PaginationInput,
  SelectionItemInput,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  CalendarEventsInputQuery,
  CalendarEventsRead,
  CalendarEventsVariables,
  EventFilterGroupInput,
  EventFilterRuleInput,
} from "../../events-api.types";

// 🌎 Public Functions

/**
 * Reads one or more `calendarEvents` queries in a single aliased GraphQL HTTP
 * request, coalescing calls started in the same microtask and caching answers.
 */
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

/**
 * Shifts a `[first, last]` local-day range to the equal-length period immediately before it.
 */
export function shiftPreviousDays(
  days: readonly [string, string],
): [string, string] {
  const firstMs = Date.parse(`${days[0]}T00:00:00Z`);
  const lastMs = Date.parse(`${days[1]}T00:00:00Z`);
  const spanDays = Math.max(
    1,
    Math.round((lastMs - firstMs) / DAY_MILLISECONDS) + 1,
  );
  const previousFirst = new Date(firstMs - spanDays * DAY_MILLISECONDS)
    .toISOString()
    .slice(0, 10);
  const previousLast = new Date(firstMs - DAY_MILLISECONDS)
    .toISOString()
    .slice(0, 10);

  return [previousFirst, previousLast];
}

/**
 * Turns the strips' state into the five `calendarEvents` variables.
 */
export function toCalendarEventsInput(
  query: CalendarEventsInputQuery,
): CalendarEventsVariables {
  const filterState = startFilterState(query.days, query.filter);

  for (
    let next = filterState.stack.pop();
    next !== undefined;
    next = filterState.stack.pop()
  ) {
    for (const rule of next.rules) {
      const item = toFilterRuleItem(rule, next.skippedField);

      if (item !== null) {
        next.into.push(item);
      }
    }

    pushChildGroups(next.groups, next.into, filterState);
  }

  for (const item of filterState.created.toReversed()) {
    if (item.nested.length === 0) {
      item.parent.splice(item.parent.indexOf(item.entry), 1);
    }
  }

  const { columns, metrics } = readColumnsAndMetrics(query);
  const tags: SelectionItemInput[] = [];

  pushSelectedTags(query, tags);

  const selection = [...columns, ...tags, ...metrics];

  return {
    ...(filterState.items.length > 0 ? { filtering: filterState.items } : {}),
    ...toGroupingPart(query.grouping),
    ...toPaginationPart(query),
    ...(selection.length > 0 ? { selection } : {}),
    ...toSortingPart(query.sort),
  };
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

/** Queues nested filter child groups onto the iterative filter traversal stack. */
function pushChildGroups(
  children: readonly EventFilterGroupInput[],
  into: FilterItemInput[],
  state: Readonly<{
    created: {
      entry: FilterItemInput;
      nested: FilterItemInput[];
      parent: FilterItemInput[];
    }[];
    stack: {
      groups: readonly EventFilterGroupInput[];
      into: FilterItemInput[];
      rules: readonly EventFilterRuleInput[];
      skippedField: string | undefined;
    }[];
  }>,
): void {
  for (const child of children) {
    const nested: FilterItemInput[] = [];
    const entry: FilterItemInput = {
      combinator: child.combinator,
      items: nested,
    };

    into.push(entry);
    state.created.push({ entry, nested, parent: into });
    state.stack.push({
      groups: child.groups ?? [],
      into: nested,
      rules: child.rules ?? [],
      skippedField: undefined,
    });
  }
}

/** Appends deduplicated stripped tag keys to `items`. */
function pushSelectedTags(
  query: CalendarEventsInputQuery,
  items: SelectionItemInput[],
): void {
  const tags = new Set<string>();

  for (const raw of new Set(query.select?.tags)) {
    tags.add(raw.replace(TAG_FIELD_PREFIX, ""));
  }

  for (const raw of new Set(query.extras?.columns)) {
    if (!CALENDAR_NON_TAG_COLUMNS.has(raw)) {
      tags.add(raw.replace(TAG_FIELD_PREFIX, ""));
    }
  }

  for (const tag of tags) {
    if (!/^$|^\*$/u.test(tag)) {
      items.push({ tag });
    }
  }
}

/** Reads deduplicated event columns and metric slugs into separate lists. */
function readColumnsAndMetrics(query: CalendarEventsInputQuery): {
  columns: SelectionItemInput[];
  metrics: SelectionItemInput[];
} {
  const extras = query.extras ?? {};
  const columns: SelectionItemInput[] = [];
  const columnSet = new Set([
    ...new Set(query.select?.columns),
    ...new Set(extras.columns),
  ]);

  for (const column of columnSet) {
    if (CALENDAR_EVENT_COLUMNS.has(column)) {
      columns.push({ column });
    }
  }

  const metrics: SelectionItemInput[] = [];
  const metricSet = new Set(query.metrics ?? extras.metrics);

  metricSet.delete("");

  for (const metric of metricSet) {
    metrics.push({ metric });
  }

  return { columns, metrics };
}

/** Initializes the iterative filter-flattening state from `days` and `filter`. */
function startFilterState(
  days: readonly [string, string] | undefined,
  filter: EventFilterGroupInput | null | undefined,
): {
  created: {
    entry: FilterItemInput;
    nested: FilterItemInput[];
    parent: FilterItemInput[];
  }[];
  items: FilterItemInput[];
  stack: {
    groups: readonly EventFilterGroupInput[];
    into: FilterItemInput[];
    rules: readonly EventFilterRuleInput[];
    skippedField: string | undefined;
  }[];
} {
  const items: FilterItemInput[] = days
    ? [
        {
          field: DERIVED_FIELD_IDS.date,
          operator: "BETWEEN",
          values: [...days],
        },
      ]
    : [];
  const stack: {
    groups: readonly EventFilterGroupInput[];
    into: FilterItemInput[];
    rules: readonly EventFilterRuleInput[];
    skippedField: string | undefined;
  }[] = [];

  if (filter) {
    const root: EventFilterGroupInput =
      filter.combinator === "AND"
        ? filter
        : { combinator: "AND", groups: [filter] };

    stack.push({
      groups: root.groups ?? [],
      into: items,
      rules: root.rules ?? [],
      skippedField: days === undefined ? undefined : DERIVED_FIELD_IDS.date,
    });
  }

  return { created: [], items, stack };
}

/** Converts one `EventFilterRuleInput` into a `FilterItemInput` rule, or null if skipped. */
function toFilterRuleItem(
  rule: EventFilterRuleInput,
  skippedField: string | undefined,
): FilterItemInput | null {
  const rawField = rule.path.slice(0, 1).join("");

  if (rawField === skippedField) {
    return null;
  }

  const cleanedField = rawField
    .replace(/^tag:/u, "")
    .replace(/^end-/u, "end_")
    .replace(/^during-/u, "during_");
  const isLiteral = /^(?:text|duration-minutes)$/u.test(cleanedField);
  const values: string[] = [];

  for (const value of rule.values ?? []) {
    values.push(
      isLiteral
        ? value
        : value
            .replace(/^tag:/u, "")
            .replace(/^end-/u, "end_")
            .replace(/^during-/u, "during_"),
    );
  }

  return {
    ...(/^$|^\*$/u.test(cleanedField) ? {} : { field: cleanedField }),
    ...(rule.negated ? { negated: true } : {}),
    operator: rule.filterOperator,
    ...(values.length > 0 ? { values } : {}),
  };
}

/** Converts `EventGroupingInput` levels into a partial `{ grouping }` object. */
function toGroupingPart(
  grouping: CalendarEventsInputQuery["grouping"],
): Pick<CalendarEventsVariables, "grouping"> {
  const result: string[][] = [];

  for (const level of new Set(grouping?.levels)) {
    const raw = level.tags?.length ? level.tags : [level.parent ?? level.field];
    const entries: string[] = [];

    for (const entry of raw) {
      entries.push(
        entry
          .replace(/^tag:/u, "")
          .replace(/^end-/u, "end_")
          .replace(/^during-/u, "during_"),
      );
    }

    result.push(entries);
  }

  return result.length > 0 ? { grouping: result } : {};
}

/** Converts page / limit fields into a partial `{ pagination }` object. */
function toPaginationPart(
  query: CalendarEventsInputQuery,
): Pick<CalendarEventsVariables, "pagination"> {
  const raw =
    typeof query.page === "object"
      ? query.page
      : (query.pagination ?? { limit: query.pageSize, page: query.page });
  const pagination: PaginationInput = {
    ...(typeof raw.limit === "number" ? { limit: raw.limit } : {}),
    ...(typeof raw.page === "number" ? { page: raw.page } : {}),
  };

  return Object.keys(pagination).length > 0 ? { pagination } : {};
}

/** Converts `QuerySortLevel[]` into a partial `{ sorting }` object. */
function toSortingPart(
  sort: CalendarEventsInputQuery["sort"],
): Pick<CalendarEventsVariables, "sorting"> {
  const result: SortLevelInput[] = [];

  for (const level of new Set(sort)) {
    const item: SortLevelInput = { sortKey: API_KEYS[level.sortKey] };
    const metrics: Partial<
      Record<typeof level.sortKey, null | string | undefined>
    > = {
      ...METRIC_SLUGS,
      METRIC: level.metric,
    };
    const metric = metrics[level.sortKey];

    if (metric) {
      item.metric = metric;
    }

    if (level.sortDirection) {
      item.sortDirection = level.sortDirection;
    }

    if (level.sortKey === "TAG" && level.tag) {
      item.tag = level.tag.replace(/^tag:/u, "");
    }

    result.push(item);
  }

  return result.length > 0 ? { sorting: result } : {};
}
