import {
  CALENDAR_EVENT_COLUMNS,
  CALENDAR_NON_TAG_COLUMNS,
  DAY_METRIC_PREFIX,
  DAY_MILLISECONDS,
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  API_KEYS,
  METRIC_SLUGS,
} from "../../../../../../../query-bar/components/sort-strip/sort-strip.constants";

import type {
  CalendarEventsResultFieldsFragment,
  FilterItemInput,
  MetricValueFieldsFragment,
  PaginationInput,
  SelectionItemInput,
  SortLevelInput,
} from "../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  CalendarEventsInputQuery,
  CalendarEventsRead,
  CalendarEventsVariables,
  CalendarFilterState,
  EventFilterGroupInput,
  EventFilterRuleInput,
  GroupExtras,
  GroupNodeRead,
} from "../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Maps one raw `calendarEvents` GraphQL fragment into `CalendarEventsRead`. */
export function mapCalendarEventsResult(
  raw: CalendarEventsResultFieldsFragment,
): CalendarEventsRead {
  return {
    eventPage: raw.eventPage ? mapBatchEventPage(raw.eventPage) : null,
    groupPage: raw.groupPage
      ? {
          nodes: raw.groupPage.nodes,
          page: { ...raw.groupPage.pageInfo, total: raw.groupPage.totalCount },
        }
      : null,
    timezone: raw.timezone,
    values: raw.values,
  };
}

/** Reads a group's `columnCounts` entry, in the order the table's columns ask, or none. */
export function readColumnCountsEntry(
  values: readonly MetricValueFieldsFragment[],
  extras: GroupExtras | undefined,
): Pick<GroupNodeRead, "columnCounts"> {
  const columns = extras?.columns ?? [];

  if (columns.length === 0) {
    return {};
  }

  const byMetric = new Map(Array.from(values, toMetricEntry));
  const columnCounts: number[] = [];

  for (const column of columns) {
    const metricKey = CALENDAR_EVENT_COLUMNS.has(column)
      ? `column:${column}`
      : `tag:${column.replace(TAG_FIELD_PREFIX, "")}`;

    columnCounts.push(byMetric.get(metricKey) ?? 0);
  }

  return { columnCounts };
}

/** Reads a group's `events` count, its `spanCounts` in the order the spans were asked, and its `day:` counts when `extras.days`. */
export function readEventCounts(
  values: readonly MetricValueFieldsFragment[],
  extras: GroupExtras | undefined,
): Pick<GroupNodeRead, "count" | "dayCounts" | "spanCounts"> {
  const byMetric = new Map(Array.from(values, toMetricEntry));
  const counts: Pick<GroupNodeRead, "count" | "dayCounts" | "spanCounts"> = {
    count: byMetric.get("events") ?? 0,
  };

  // Named functions rather than callbacks or helpers keep the call stack shallow.
  if (extras?.spans) {
    const spanCounts: number[] = [];

    for (const { first, last } of extras.spans) {
      spanCounts.push(byMetric.get(`span:${first}:${last}`) ?? 0);
    }

    counts.spanCounts = spanCounts;
  }

  if (extras?.days === true) {
    counts.dayCounts = Array.from(values, toDayCounts).flat();
  }

  return counts;
}

/** Shifts a `[first, last]` local-day range to the equal-length period immediately before it. */
export function shiftPreviousDays(
  days: readonly [string, string],
): [string, string] {
  const firstMs = Date.parse(`${days[0]}T00:00:00Z`);
  const lastMs = Date.parse(`${days[1]}T00:00:00Z`);
  const spanDays = Math.max(
    1,
    Math.round((lastMs - firstMs) / DAY_MILLISECONDS) + 1,
  );

  return [
    new Date(firstMs - spanDays * DAY_MILLISECONDS).toISOString().slice(0, 10),
    new Date(firstMs - DAY_MILLISECONDS).toISOString().slice(0, 10),
  ];
}

/** Turns the strips' state into the five `calendarEvents` variables. */
export function toCalendarEventsInput(
  query: CalendarEventsInputQuery,
): CalendarEventsVariables {
  const filterState = startFilterState(query);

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

  const { columns, measures } = readColumnsAndMeasures(query);
  const tags: SelectionItemInput[] = [];

  pushSelectedTags(query, tags);

  const selection = [...columns, ...tags, ...measures];

  return {
    ...(filterState.items.length > 0 ? { filtering: filterState.items } : {}),
    ...toGroupingPart(query.grouping),
    ...toPaginationPart(query),
    ...(selection.length > 0 ? { selection } : {}),
    ...toSortingPart(query.sort),
  };
}

// 🔏 Private Functions

/** Maps a raw `eventPage`. The one place that reads an open edge, which the API answers as null. */
function mapBatchEventPage(
  rawEventPage: NonNullable<CalendarEventsResultFieldsFragment["eventPage"]>,
): NonNullable<CalendarEventsRead["eventPage"]> {
  const events: CalendarEventRecord[] = [];

  for (const event of rawEventPage.nodes) {
    const isOpen = event.end === null || event.start === null;

    events.push({
      color: null,
      durationMinutes: isOpen ? Infinity : Number(event.durationMinutes),
      end: new Date(event.end ?? OPEN_END),
      id: event.id,
      name: event.name ?? "",
      note: event.note,
      start: new Date(event.start ?? OPEN_START),
      startLocalDay: event.startLocalDay,
      startLocalHour: event.startLocalHour,
      tags: event.tags,
      timezone: event.timezone,
    });
  }

  return {
    events,
    page: { ...rawEventPage.pageInfo, total: rawEventPage.totalCount },
  };
}

/** Queues nested filter child groups onto the iterative filter traversal stack. */
function pushChildGroups(
  children: readonly EventFilterGroupInput[],
  into: FilterItemInput[],
  state: Readonly<CalendarFilterState>,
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

/** Reads deduplicated event columns, and what to measure (metric slugs, spans and any counted days), into separate lists. */
function readColumnsAndMeasures(query: CalendarEventsInputQuery): {
  columns: SelectionItemInput[];
  measures: SelectionItemInput[];
} {
  const extras = query.extras ?? {};
  const columnSet = new Set([
    ...new Set(query.select?.columns),
    ...new Set(extras.columns),
  ]);
  const columns = Array.from(columnSet, toColumnItems).flat();

  const measures: SelectionItemInput[] = [];
  const metricSet = new Set(query.metrics ?? extras.metrics);

  metricSet.delete("");

  for (const metric of metricSet) {
    measures.push({ metric });
  }

  for (const span of new Set(extras.spans)) {
    measures.push({ span });
  }

  if (extras.days === true) {
    measures.push({ days: true });
  }

  return { columns, measures };
}

/** Initializes the iterative filter-flattening state from `query`. */
function startFilterState(
  query: CalendarEventsInputQuery,
): CalendarFilterState {
  const items: FilterItemInput[] = [];
  let skippedField: string | undefined;

  if (query.days !== undefined) {
    const [first, last] = query.days;
    const firstMs = Date.parse(`${first}T00:00:00Z`);
    const spanDays = Math.max(
      1,
      Math.round(
        (Date.parse(`${last}T00:00:00Z`) - firstMs) / DAY_MILLISECONDS,
      ) + 1,
    );
    const values = query.previousPeriod
      ? [
          new Date(firstMs - spanDays * DAY_MILLISECONDS)
            .toISOString()
            .slice(0, 10),
          new Date(firstMs - DAY_MILLISECONDS).toISOString().slice(0, 10),
        ]
      : [first, last];

    items.push({ field: DERIVED_FIELD_IDS.date, operator: "BETWEEN", values });
    skippedField = DERIVED_FIELD_IDS.date;
  }

  const stack: CalendarFilterState["stack"] = [];

  if (query.filter) {
    const root: EventFilterGroupInput =
      query.filter.combinator === "AND"
        ? query.filter
        : { combinator: "AND", groups: [query.filter] };

    stack.push({
      groups: root.groups ?? [],
      into: items,
      rules: root.rules ?? [],
      skippedField,
    });
  }

  return { created: [], items, stack };
}

/** A column events have, as a list of one selection item; else empty. */
function toColumnItems(column: string): SelectionItemInput[] {
  return CALENDAR_EVENT_COLUMNS.has(column) ? [{ column }] : [];
}

/** A `day:` value's day and count, as a list of one; else empty. */
function toDayCounts({
  metric,
  value,
}: MetricValueFieldsFragment): { count: number; day: string }[] {
  return metric.startsWith(DAY_METRIC_PREFIX)
    ? [{ count: Number(value), day: metric.slice(DAY_METRIC_PREFIX.length) }]
    : [];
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
    .replace(/^(end|during)-/u, "$1_");
  const isLiteral = /^(?:text|duration-minutes)$/u.test(cleanedField);
  const values: string[] = [];

  for (const value of rule.values ?? []) {
    values.push(
      isLiteral
        ? value
        : value.replace(/^tag:/u, "").replace(/^(end|during)-/u, "$1_"),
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
        entry.replace(/^tag:/u, "").replace(/^(end|during)-/u, "$1_"),
      );
    }

    result.push(entries);
  }

  return result.length > 0 ? { grouping: result } : {};
}

/** A value's metric and number, as a map's entry. */
function toMetricEntry(item: MetricValueFieldsFragment): [string, number] {
  return [item.metric, Number(item.value)];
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
    > = { ...METRIC_SLUGS, METRIC: level.metric };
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
