import {
  CALENDAR_EVENT_COLUMNS,
  CALENDAR_NON_TAG_COLUMNS,
  DAY_KEY_PREFIX,
  DAY_MILLISECONDS,
  OPEN_END,
  OPEN_START,
  TOTAL_DURATION_NAME,
} from "../../../../../../../calendar-frame/events-api.constants";
import {
  DERIVED_FIELD_IDS,
  TAG_FIELD_PREFIX,
} from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { METRIC_SLUGS } from "../../../../../../../query-bar/components/sort-strip/sort-strip.constants";

import type {
  CalendarEventsResultFieldsFragment,
  CalendarGroupFieldsFragment,
  FilterItemInput,
  PaginationInput,
  SortLevelInput,
} from "../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  CalendarEventsInputQuery,
  CalendarEventsRead,
  CalendarEventsVariables,
  CalendarFilterState,
  CalendarGroupRead,
  EventFilterGroupInput,
  EventFilterRuleInput,
  GroupExtras,
  GroupNodeRead,
  MetricValue,
  PageData,
} from "../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Maps one raw `calendarEvents` GraphQL fragment into `CalendarEventsRead`. */
export function mapCalendarEventsResult(
  raw: CalendarEventsResultFieldsFragment,
): CalendarEventsRead {
  return {
    eventPage: raw.eventPage ? mapBatchEventPage(raw.eventPage) : null,
    ...mapGroupPage(raw.groupPage),
    timezone: raw.timezone,
  };
}

/** Reads a group's `columnCounts` entry, in the order the table's columns ask, or none. */
export function readColumnCountsEntry(
  values: readonly MetricValue[],
  extras: GroupExtras | undefined,
): Pick<GroupNodeRead, "columnCounts"> {
  const columns = extras?.columns ?? [];

  if (columns.length === 0) {
    return {};
  }

  const byMetric = new Map(Array.from(values, toMetricEntry));
  const columnCounts: number[] = [];

  for (const column of columns) {
    columnCounts.push(byMetric.get(column.replace(TAG_FIELD_PREFIX, "")) ?? 0);
  }

  return { columnCounts };
}

/** Reads a group's `events` count, or 0. */
export function readEventCounts({
  values,
}: Readonly<Pick<CalendarGroupRead, "values">>): Pick<GroupNodeRead, "count"> {
  const byMetric = new Map(Array.from(values, toMetricEntry));

  return { count: byMetric.get("events") ?? 0 };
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
  const selection = [
    ...new Set([...columns, ...listSelectedTags(query), ...measures]),
  ];

  return {
    ...(filterState.items.length > 0 ? { filtering: filterState.items } : {}),
    ...toGroupingPart(query.grouping),
    ...toPaginationPart(query),
    ...(selection.length > 0 ? { selection } : {}),
    ...toSortingPart(query.sort),
  };
}

// 🔏 Private Functions

/** The deduplicated, stripped tag keys the selection and counted columns name. */
function listSelectedTags(query: CalendarEventsInputQuery): string[] {
  const tags = new Set<string>();

  for (const raw of new Set(query.select?.tags)) {
    tags.add(raw.replace(TAG_FIELD_PREFIX, ""));
  }

  for (const raw of new Set(query.extras?.columns)) {
    if (!CALENDAR_NON_TAG_COLUMNS.has(raw)) {
      tags.add(raw.replace(TAG_FIELD_PREFIX, ""));
    }
  }

  tags.delete("");
  tags.delete("*");

  return [...tags];
}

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

  return { events, page: toPageData(rawEventPage) };
}

/** Maps one raw group: its level's key and label, any day, and values by the web's names. */
function mapBatchGroup({
  levels,
  values,
}: CalendarGroupFieldsFragment): CalendarGroupRead {
  const [level, dayLevel] = levels;
  const mapped: MetricValue[] = [];

  for (const { field, value } of values) {
    mapped.push({ metric: toMetricName(field), previous: null, value });
  }

  return {
    ...toDayPart(dayLevel?.key),
    key: level?.key ?? null,
    label: level?.label ?? "",
    values: mapped,
  };
}

/** Maps the groups; the whole set, measured, is one group of no levels, whose values are the answer's. */
function mapGroupPage(
  groupPage: CalendarEventsResultFieldsFragment["groupPage"],
): Pick<CalendarEventsRead, "groupPage" | "values"> {
  if (!groupPage) {
    return { groupPage: null, values: [] };
  }

  const nodes: CalendarGroupRead[] = [];

  for (const node of groupPage.nodes) {
    nodes.push(mapBatchGroup(node));
  }

  return groupPage.nodes[0]?.levels.length === 0
    ? { groupPage: null, values: nodes[0]?.values ?? [] }
    : { groupPage: { nodes, page: toPageData(groupPage) }, values: [] };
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

/** Reads deduplicated event columns, and the metrics to measure, as selection names. */
function readColumnsAndMeasures(query: CalendarEventsInputQuery): {
  columns: string[];
  measures: string[];
} {
  const extras = query.extras ?? {};
  const columnSet = new Set([
    ...new Set(query.select?.columns),
    ...new Set(extras.columns),
  ]);
  const columns: string[] = [];

  for (const column of columnSet) {
    if (CALENDAR_EVENT_COLUMNS.has(column)) {
      columns.push(column);
    }
  }

  const metricSet = new Set(query.metrics ?? extras.metrics);

  metricSet.delete("");

  const measures: string[] = [];

  for (const metric of metricSet) {
    measures.push(metric === "duration" ? TOTAL_DURATION_NAME : metric);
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

/** The day of a group counted by day, as `YYYY-MM-DD`, or nothing. */
function toDayPart(
  key: null | string | undefined,
): Pick<CalendarGroupRead, "day"> {
  return key
    ? { day: key.slice(DAY_KEY_PREFIX.length).replaceAll("_", "-") }
    : {};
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
function toMetricEntry(item: MetricValue): [string, number] {
  return [item.metric, Number(item.value)];
}

/** The web's name of an answered value: the duration metric is asked apart from the column. */
function toMetricName(field: string): string {
  return field === TOTAL_DURATION_NAME ? "duration" : field;
}

/** Where a raw page sits, its size as the web's `limit`. */
function toPageData({
  pageInfo,
  totalCount,
}: Readonly<{
  pageInfo: { count: number; page: number; size: number };
  totalCount: number;
}>): PageData {
  const { count, page, size } = pageInfo;

  return { count, limit: size, page, total: totalCount };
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
    ...(typeof raw.limit === "number" ? { size: raw.limit } : {}),
    ...(typeof raw.page === "number" ? { page: raw.page } : {}),
  };

  return Object.keys(pagination).length > 0 ? { pagination } : {};
}

/** Converts `QuerySortLevel[]` into a partial `{ sorting }` object. */
function toSortingPart(
  sort: CalendarEventsInputQuery["sort"],
): Pick<CalendarEventsVariables, "sorting"> {
  const result: SortLevelInput[] = [];

  // A level names its field by its key: the metric picked, the bare tag key, or a reserved name.
  for (const { metric, sortDirection, sortKey, tag } of new Set(sort)) {
    const names: Partial<Record<string, string>> = {
      ...METRIC_SLUGS,
      METRIC: metric ?? "",
      ...(tag ? { TAG: tag.replace(TAG_FIELD_PREFIX, "") } : {}),
    };

    result.push({
      field: names[sortKey] ?? "group",
      order: sortDirection === "DESC" ? "DESCENDING" : "ASCENDING",
    });
  }

  return result.length > 0 ? { sorting: result } : {};
}
