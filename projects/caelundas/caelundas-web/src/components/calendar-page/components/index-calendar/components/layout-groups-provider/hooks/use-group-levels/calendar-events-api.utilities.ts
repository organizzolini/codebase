import { toQueryInput } from "@codebase/presentation";

import {
  CALENDAR_EVENT_COLUMNS,
  CALENDAR_NON_ATTRIBUTE_COLUMNS,
  DAY_MILLISECONDS,
  OPEN_END,
  OPEN_START,
  PERIOD_KEY_PREFIX,
  SENT_FIELDS,
  SENT_OPERATORS,
  TOTAL_DURATION_NAME,
} from "../../../../../../../calendar-frame/events-api.constants";
import { DEFAULT_PAGE_SIZE } from "../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toQueryRules } from "../../../../../../../query-bar/hooks/use-calendar-query/use-calendar-query.utilities";
import { ALL_ATTRIBUTES_FIELD } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { DATE_FIELD } from "../../../../../../../query-bar/query-string.constants";

import type {
  CalendarEventsResultFieldsFragment,
  CalendarGroupFieldsFragment,
} from "../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  CalendarEventsInputQuery,
  CalendarEventsRead,
  CalendarEventsVariables,
  CalendarGroupRead,
  FilterRule,
  GroupExtras,
  GroupNodeRead,
  MetricValue,
  PageData,
  PageQuery,
} from "../../../../../../../calendar-frame/events-api.types";
import type { QueryFilterNode, QueryFilterRule } from "@codebase/presentation";

// 🌎 Public Functions

/** The nodes the API counts against its cap: each of the tree's, and each value but a range's. */
export function countSentNodes(root: QueryFilterNode): number {
  const pending = [root];
  let count = 0;

  // The loop also reaches what it appends.
  for (const node of pending) {
    count += 1;

    if ("and" in node) pending.push(...node.and);
    else if ("or" in node) pending.push(...node.or);
    else if ("not" in node) pending.push(node.not);
    else if (node.condition.operator !== "BETWEEN") {
      count += node.condition.values.length;
    }
  }

  return count;
}

/** The conditions a filter holds, all of which must. */
export function listClauses(
  filter: null | QueryFilterNode | undefined,
): QueryFilterNode[] {
  if (filter === null || filter === undefined) return [];

  return "and" in filter ? filter.and : [filter];
}

/** Maps one raw `calendarEvents` GraphQL fragment into `CalendarEventsRead`. */
export function mapCalendarEventsResult(
  raw: CalendarEventsResultFieldsFragment,
): CalendarEventsRead {
  return {
    eventPage: raw.eventPage ? mapEventPage(raw.eventPage) : null,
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
    columnCounts.push(byMetric.get(column) ?? 0);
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

/** Turns the strips' state into the `calendarEvents` variables, built as the shared bar builds them. */
export function toCalendarEventsInput(
  query: CalendarEventsInputQuery,
): CalendarEventsVariables {
  const { columns, measures } = readColumnsAndMeasures(query);
  const attributes = [
    ...new Set([...columns, ...listSelectedAttributes(query)]),
  ];
  // Shifted here, not beneath, to keep the call stack within its limit.
  const days =
    query.previousPeriod && query.days
      ? shiftPreviousDays(query.days)
      : query.days;
  const clauses = [...toDayClauses(days), ...listClauses(query.filter)];
  // Written here, not through `toQueryInput`, which would pass the call stack limit.
  const sent: CalendarEventsVariables["query"] = {
    ...toGroupingPart(query.grouping),
    pagination: toPagination(query),
  };

  if (attributes.length > 0) sent.selecting = { attributes };
  if (query.sort?.length) sent.sorting = { levels: [...query.sort] };

  if (clauses.length > 0) sent.filtering = { root: { and: clauses } };

  return { ...(measures.length > 0 ? { metrics: measures } : {}), query: sent };
}

/** Writes the link's rules as the reads' filter, leaving out its days and unfinished rules; none answers `null`. */
export function toEventFilterInput(
  filter: readonly FilterRule[] | undefined,
): null | QueryFilterNode {
  const rules = toSentRules(filter ?? []);
  const sent = toQueryInput({
    display: [],
    filtering: { rules },
    layout: "",
  });

  return sent.filtering?.root ?? null;
}

/**
 * The link's rules but its days, as the API compares: the strips' worded
 * comparisons are this application's to send.
 */
export function toSentRules(rules: readonly FilterRule[]): QueryFilterRule[] {
  const sent: QueryFilterRule[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const rule of toQueryRules(rules)) {
    if (rule.field === DATE_FIELD) continue;

    const [operator, isOpposite] = SENT_OPERATORS.get(rule.operator) ?? [
      rule.operator,
      false,
    ];

    sent.push({
      field: SENT_FIELDS.get(rule.field) ?? rule.field,
      ...((rule.negated === true) === isOpposite ? {} : { negated: true }),
      operator,
      values: rule.values,
    });
  }

  return sent;
}

// 🔏 Private Functions

/** The deduplicated attribute keys the selection and counted columns name. */
function listSelectedAttributes(query: CalendarEventsInputQuery): string[] {
  const attributes = new Set<string>();

  for (const raw of new Set(query.select?.attributes)) {
    attributes.add(raw);
  }

  for (const raw of new Set(query.extras?.columns)) {
    if (!CALENDAR_NON_ATTRIBUTE_COLUMNS.has(raw)) {
      attributes.add(raw);
    }
  }

  attributes.delete("");
  attributes.delete(ALL_ATTRIBUTES_FIELD);

  return [...attributes];
}

/** Maps a raw `eventPage`. The one place that reads an open edge, which the API answers as null. */
function mapEventPage(
  rawEventPage: NonNullable<CalendarEventsResultFieldsFragment["eventPage"]>,
): NonNullable<CalendarEventsRead["eventPage"]> {
  const events: CalendarEventRecord[] = [];

  for (const event of rawEventPage.nodes) {
    const isOpen = event.end === null || event.start === null;

    events.push({
      attributes: event.attributes,
      color: null,
      durationMinutes: isOpen ? Infinity : Number(event.durationMinutes),
      end: new Date(event.end ?? OPEN_END),
      id: event.id,
      name: event.name ?? "",
      note: event.note,
      start: new Date(event.start ?? OPEN_START),
      startLocalDay: event.startLocalDay,
      startLocalHour: event.startLocalHour,
      timezone: event.timezone,
    });
  }

  return { events, page: toPageData(rawEventPage) };
}

/** Maps one raw group: its level's key and label, any period, and values by the web's names. */
function mapGroup({
  levels,
  values,
}: CalendarGroupFieldsFragment): CalendarGroupRead {
  const [level, periodLevel] = levels;
  const mapped: MetricValue[] = [];

  for (const { field, value } of values) {
    mapped.push({ metric: toMetricName(field), previous: null, value });
  }

  return {
    ...toPeriodPart(periodLevel),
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
    nodes.push(mapGroup(node));
  }

  return groupPage.nodes[0]?.levels.length === 0
    ? { groupPage: null, values: nodes[0]?.values ?? [] }
    : { groupPage: { nodes, page: toPageData(groupPage) }, values: [] };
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

/** The rule that keeps the events of `days`. */
function toDayClauses(
  days: CalendarEventsInputQuery["days"],
): QueryFilterNode[] {
  if (days === undefined) return [];

  const values = [...days];

  return [{ condition: { field: DATE_FIELD, operator: "BETWEEN", values } }];
}

/** The grouping as levels, and the values each keeps as headings, written `attribute/value`. */
function toGroupingPart(
  grouping: CalendarEventsInputQuery["grouping"],
): Pick<CalendarEventsVariables["query"], "grouping"> {
  const levels: string[] = [];
  const filters: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const level of grouping ?? []) {
    for (const [at, entry] of level.entries()) {
      const field = entry.split("/", 1).join("");

      if (at === 0) levels.push(field);
      if (entry !== field) filters.push(entry);
    }
  }

  if (levels.length === 0) return {};

  return {
    grouping: { ...(filters.length > 0 ? { filters } : {}), levels },
  };
}

/** A value's metric and number, as a map's entry. */
function toMetricEntry(item: MetricValue): [string, number] {
  return [item.metric, Number(item.value)];
}

/** The web's name of an answered value: the duration metric is asked apart from the column. */
function toMetricName(field: string): string {
  return field === TOTAL_DURATION_NAME ? "duration" : field;
}

/** Where a raw page sits among its pages. */
function toPageData({
  pageInfo,
  totalCount,
}: Readonly<{
  pageInfo: { count: number; page: number; size: number };
  totalCount: number;
}>): PageData {
  const { count, page, size } = pageInfo;

  return { count, page, size, total: totalCount };
}

/** The page to read: the one asked, else the first. */
function toPagination(query: CalendarEventsInputQuery): PageQuery {
  const raw =
    typeof query.page === "object"
      ? query.page
      : (query.pagination ?? { page: query.page, size: query.pageSize });

  return { page: raw.page ?? 1, size: raw.size ?? DEFAULT_PAGE_SIZE };
}

/** The day or month of a group read by one, null for an open edge; none on any other read. */
function toPeriodPart(
  level: CalendarGroupFieldsFragment["levels"][number] | undefined,
): Pick<CalendarGroupRead, "period"> {
  if (level === undefined) return {};

  const { key } = level;

  return {
    period: key === null ? null : key.replace(PERIOD_KEY_PREFIX, ""),
  };
}
