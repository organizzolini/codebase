import { Kind, parse, valueFromASTUntyped } from "graphql";

import {
  KEY_FORMATS_BY_FIELD,
  NATURAL_COLLATOR,
} from "../../../src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { VIEWS } from "../../../src/components/query-bar/components/layout-strips/components/view-strip/view-strip.constants";
import { METRIC_CATALOG_FIXTURE } from "../../metrics/metric-catalog-fixture";

import type { EventFilterNode } from "../../../src/components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";
import type {
  CalendarEventsQueryVariables,
  CalendarEventsResultFieldsFragment,
  CalendarGroupFieldsFragment,
  FilterItemInput,
  MetricValueFieldsFragment,
  SelectionItemInput,
  SortLevelInput,
} from "../../../src/graphql/generated/operations";
import type { FixtureEvent, FixtureTag } from "../calendar-fixture";

/**
 * Minute bounds for a named duration filter bucket.
 */
interface DurationBucket {
  maximum: number;
  minimum: number;
  value: string;
}

const DURATION_BUCKETS: readonly DurationBucket[] = [
  { maximum: 0, minimum: 0, value: "instant" },
  { maximum: 59, minimum: 1, value: "minutes" },
  { maximum: 1439, minimum: 60, value: "hours" },
  { maximum: 10_079, minimum: 1440, value: "days" },
  { maximum: 43_199, minimum: 10_080, value: "weeks" },
  { maximum: Number.MAX_SAFE_INTEGER, minimum: 43_200, value: "months" },
];

// 🏷️ Types

/**
 * Tag tree lookups provided by `calendar-api.ts`.
 */
export interface CalendarApiTree {
  ancestors: (id: string) => readonly string[];
  appearances: (id: string) => readonly {
    depth: number;
    parentId: null | string;
    path: string;
    rootId: string;
  }[];
  byId: ReadonlyMap<string, FixtureTag>;
  depth: (id: string) => number;
  path: (id: string) => string;
  root: (id: string) => string;
}

/**
 * One extracted aliased `calendarEvents` call from a GraphQL request.
 */
export interface ExtractedCalendarEventsCall {
  alias: string;
  variables: CalendarEventsQueryVariables;
}

/**
 * One group bucket before sorting and pagination.
 */
interface GroupBucket {
  days?: readonly [string, string];
  events: FixtureEvent[];
  key: null | string;
  label: string;
  rank: string;
}

/**
 * Parsed `calendarEvents` selection buckets.
 */
interface ParsedSelection {
  columns: string[];
  metrics: string[];
  tags: string[];
}

const CALENDAR_FIELD_IDS = new Set([
  "date",
  "duration",
  "duration-minutes",
  "hour",
  "text",
  "weekday",
]);

const TIME_PERIOD_IDS = new Set([
  "day",
  "duration",
  "during_day",
  "during_month",
  "during_week",
  "during_year",
  "end_day",
  "end_hour",
  "end_month",
  "end_week",
  "end_weekday",
  "end_year",
  "hour",
  "month",
  "week",
  "weekday",
  "year",
]);

const TAG_OPERATORS = new Set([
  "HAS_ALL_OF",
  "HAS_ANY_OF",
  "IS_ANY_OF",
  "IS_NONE_OF",
]);

const CATALOG_SLUGS = new Set(
  METRIC_CATALOG_FIXTURE.metrics.map((metric) => metric.slug),
);

const DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();
const HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();
const TIMESTAMP_FORMATS = new Map<string, Intl.DateTimeFormat>();

/** Tag keys referenced by built-in `VIEWS` beyond the small `FIXTURE_TAGS` tree. */
const VIEW_TAG_KEYS = collectViewTagKeys();

/**
 * Evaluates one `calendarEvents` call against the fixture events and tag tree.
 */
export function answerCalendarEvents(
  events: readonly FixtureEvent[],
  tree: CalendarApiTree,
  variables: CalendarEventsQueryVariables,
): CalendarEventsResultFieldsFragment {
  const filtering = toList(variables.filtering);
  const grouping = toGroupingMatrix(variables.grouping);
  const sorting = toList(variables.sorting);

  validateFiltering(filtering, tree);
  validateGrouping(grouping, tree);

  const selection = parseSelection(toList(variables.selection), tree);
  const overlapDates = readOverlapDates(filtering);
  const filtered = events
    .filter((event) => matchesAll(event, tree, filtering))
    .toSorted(
      (left, right) =>
        left.start.localeCompare(right.start) ||
        left.name.localeCompare(right.name),
    );
  const timezone = events[0]?.timezone ?? "UTC";
  const values = selection.metrics.map((metric) =>
    measureMetric(metric, filtered, tree, overlapDates),
  );

  if (grouping.length > 0) {
    const firstLevel = grouping[0] ?? [];
    const buckets = buildGroupBuckets(filtered, tree, firstLevel, overlapDates);
    const ordered = sortGroupBuckets(buckets, sorting, tree);
    const page = variables.pagination ?? {};
    const limit = page.limit ?? 100;
    const count = Math.max(1, Math.ceil(ordered.length / limit));
    const current = Math.min(page.page ?? 1, count);
    const from = (current - 1) * limit;
    const nodes: CalendarGroupFieldsFragment[] = ordered
      .slice(from, from + limit)
      .map((bucket) => ({
        key: bucket.key,
        label: bucket.label,
        values: measureGroupBucket(bucket, selection, tree, timezone),
      }));

    return {
      eventPage: null,
      groupPage: {
        nodes,
        pageInfo: { count, limit, page: current },
        totalCount: ordered.length,
      },
      timezone,
      values,
    };
  }

  const orderedEvents = orderUngroupedEvents(filtered, sorting, tree);
  const page = variables.pagination ?? {};
  const limit = page.limit ?? 100;
  const count = Math.max(1, Math.ceil(orderedEvents.length / limit));
  const current = Math.min(page.page ?? 1, count);
  const from = (current - 1) * limit;
  const nodes = orderedEvents
    .slice(from, from + limit)
    .map((event) => shapeEvent(event, tree, selection));

  return {
    eventPage: {
      nodes,
      pageInfo: { count, limit, page: current },
      totalCount: orderedEvents.length,
    },
    groupPage: null,
    timezone,
    values,
  };
}

// 🌎 Public Functions

/**
 * Extracts every `calendarEvents` field selection (with alias and resolved
 * variables) from a GraphQL query document.
 */
export function extractCalendarEventsCalls(
  query: string,
  variables: Record<string, unknown>,
): ExtractedCalendarEventsCall[] {
  const document = parse(query);
  const calls: ExtractedCalendarEventsCall[] = [];

  for (const definition of document.definitions) {
    if (definition.kind !== Kind.OPERATION_DEFINITION) {
      continue;
    }

    for (const selection of definition.selectionSet.selections) {
      if (
        selection.kind !== Kind.FIELD ||
        selection.name.value !== "calendarEvents"
      ) {
        continue;
      }

      const alias = selection.alias?.value ?? selection.name.value;
      const resolved: Record<string, unknown> = {};

      for (const argument of selection.arguments ?? []) {
        const value = valueFromASTUntyped(argument.value, variables);

        if (value !== undefined) {
          resolved[argument.name.value] = value;
        }
      }

      calls.push({
        alias,
        variables: resolved,
      });
    }
  }

  return calls;
}

/**
 * Validates and filters fixture events by `calendarEvents`-style `filtering`.
 */
export function filterCalendarFixtureEvents(
  events: readonly FixtureEvent[],
  tree: CalendarApiTree,
  rawFiltering: CalendarEventsQueryVariables["filtering"],
): FixtureEvent[] {
  const filtering = toList(rawFiltering);

  validateFiltering(filtering, tree);

  return events.filter((event) => matchesAll(event, tree, filtering));
}

/**
 * Validates that a tag rule field is allowed by flags or permitted descendants.
 */
function assertTagAllowed(
  field: string,
  tree: CalendarApiTree,
  isTagOperator: boolean,
  values: readonly string[],
): void {
  const tag = tree.byId.get(field);

  if (tag === undefined) {
    if (VIEW_TAG_KEYS.has(field)) {
      return;
    }

    throw new Error(`Unknown tag "${field}".`);
  }

  if (isFilterOrGroupAllowed(tag)) {
    return;
  }

  const allowedByDescendants =
    isTagOperator &&
    values.length > 0 &&
    values.every((value) => {
      const descendant = tree.byId.get(value);

      return (
        descendant !== undefined &&
        isFilterOrGroupAllowed(descendant) &&
        tree.ancestors(value).includes(field)
      );
    });

  if (!allowedByDescendants) {
    throw new Error(
      `The tag ${field} cannot be filtered by: its isFilterable and isGroupable flags are off.`,
    );
  }
}

// 🔏 Private Functions

/**
 * Builds first-level group buckets from one grouping level's entries.
 */
function buildGroupBuckets(
  events: readonly FixtureEvent[],
  tree: CalendarApiTree,
  rawEntries: readonly string[],
  overlapDates: null | readonly [string, string],
): GroupBucket[] {
  const entries = rawEntries.map((entry) => {
    if (entry.startsWith("tag:")) {
      throw new Error(`Tag keys must not use the "tag:" prefix: "${entry}".`);
    }

    return normalizeField(entry);
  });

  if (entries.length === 1 && entries[0] !== undefined) {
    const [entry] = entries;

    if (TIME_PERIOD_IDS.has(entry)) {
      return buildPeriodBuckets(events, entry, overlapDates);
    }

    if (isTimeKey(entry)) {
      return buildPickedBuckets(events, tree, [entry]);
    }

    const children = [...tree.byId.values()].filter(
      (tag) =>
        tag.parentId === entry || (tag.alsoParentIds ?? []).includes(entry),
    );

    if (children.length > 0) {
      return buildPickedBuckets(
        events,
        tree,
        children.map((child) => child.id),
      );
    }

    return buildPickedBuckets(events, tree, [entry]);
  }

  return buildPickedBuckets(events, tree, entries);
}

/**
 * Groups events by a derived time period (`year`, `month`, `during_day`, etc.).
 */
function buildPeriodBuckets(
  events: readonly FixtureEvent[],
  field: string,
  overlapDates: null | readonly [string, string],
): GroupBucket[] {
  const buckets = new Map<string, GroupBucket>();

  for (const event of events) {
    const keys = readDerivedKeys(event, field, overlapDates);

    for (const key of keys) {
      const existing = buckets.get(key);

      if (existing === undefined) {
        const formatKey = field
          .replace("end_", "end-")
          .replace("during_", "during-");
        const format = KEY_FORMATS_BY_FIELD.get(formatKey);
        const days = field.startsWith("during_")
          ? parseDuringKeyDays(key, overlapDates)
          : undefined;
        const rawValue = key.startsWith(`${field}_`)
          ? key.slice(field.length + 1)
          : key;
        const formattedInput = rawValue.replaceAll("_", "-");

        buckets.set(key, {
          ...(days === undefined ? {} : { days }),
          events: [event],
          key,
          label:
            format === undefined
              ? field === "duration"
                ? rawValue
                : key
              : format(formattedInput),
          rank: key,
        });
      } else if (existing.events.at(-1) !== event) {
        existing.events.push(event);
      }
    }
  }

  return [...buckets.values()].toSorted((left, right) =>
    NATURAL_COLLATOR.compare(left.rank, right.rank),
  );
}

/**
 * Groups events into explicitly picked tags or time keys, omitting empty groups
 * and omitting `Other` when every event matched.
 */
function buildPickedBuckets(
  events: readonly FixtureEvent[],
  tree: CalendarApiTree,
  entries: readonly string[],
): GroupBucket[] {
  const buckets = new Map<string, GroupBucket>();
  const unmatched: FixtureEvent[] = [];

  for (const event of events) {
    const tags = listEventTags(event, tree);
    let matched = false;

    for (const entry of entries) {
      const hit = isTimeKey(entry)
        ? matchesTimeKey(event, entry)
        : tags.has(entry);

      if (!hit) {
        continue;
      }

      matched = true;

      const existing = buckets.get(entry);

      if (existing === undefined) {
        const label = isTimeKey(entry)
          ? entry
          : (tree.byId.get(entry)?.name ?? entry);
        const rank = isTimeKey(entry) ? entry : tree.path(entry);

        buckets.set(entry, { events: [event], key: entry, label, rank });
      } else if (existing.events.at(-1) !== event) {
        existing.events.push(event);
      }
    }

    if (!matched) {
      unmatched.push(event);
    }
  }

  const ordered = [...buckets.values()].toSorted((left, right) =>
    NATURAL_COLLATOR.compare(left.rank, right.rank),
  );

  if (unmatched.length > 0) {
    ordered.push({
      events: unmatched,
      key: null,
      label: "Other",
      rank: "\uFFFD",
    });
  }

  return ordered;
}

/** Collects every bare tag key named in built-in view filters, groups, and sorts. */
function collectViewTagKeys(): Set<string> {
  const keys = new Set<string>();
  const strip = (raw: string): string =>
    raw.startsWith("tag:") ? raw.slice("tag:".length) : raw;
  const walkFilter = (node: EventFilterNode | undefined): void => {
    if (node === undefined) {
      return;
    }

    if (node.type === "group") {
      for (const child of node.rules) {
        walkFilter(child);
      }

      return;
    }

    for (const part of node.path) {
      keys.add(strip(part));
    }

    const values = Array.isArray(node.value) ? node.value : [node.value];

    for (const value of values) {
      if (typeof value === "string") {
        keys.add(strip(value));
      }
    }
  };

  for (const view of VIEWS) {
    walkFilter(view.search.filter);

    for (const level of view.search.group ?? []) {
      keys.add(strip(level.field));

      if (level.parent !== undefined) {
        keys.add(strip(level.parent));
      }

      for (const tag of level.tags ?? []) {
        keys.add(strip(tag));
      }
    }

    for (const sort of view.search.sort ?? []) {
      if (sort.tag !== undefined) {
        keys.add(strip(sort.tag));
      }
    }
  }

  return keys;
}

/**
 * Compares two group buckets by a reserved or catalog metric slug.
 */
function compareGroupMetric(
  left: GroupBucket,
  right: GroupBucket,
  metric: string,
  sign: number,
  tree: CalendarApiTree,
): number {
  if (metric === "name") {
    return sign * NATURAL_COLLATOR.compare(left.label, right.label);
  }

  if (metric === "start") {
    const leftStart = left.events[0]?.start ?? "";
    const rightStart = right.events[0]?.start ?? "";

    return sign * leftStart.localeCompare(rightStart);
  }

  if (metric === "end") {
    const leftEnd =
      left.events
        .map((event) => event.end)
        .toSorted()
        .at(-1) ?? "";
    const rightEnd =
      right.events
        .map((event) => event.end)
        .toSorted()
        .at(-1) ?? "";

    return sign * leftEnd.localeCompare(rightEnd);
  }

  const slug = CATALOG_SLUGS.has(metric) ? metric : "count";
  const leftValue = measureMetric(
    slug,
    left.events,
    tree,
    left.days ?? null,
  ).value;
  const rightValue = measureMetric(
    slug,
    right.events,
    tree,
    right.days ?? null,
  ).value;

  if (leftValue === null || rightValue === null) {
    return Number(leftValue === null) - Number(rightValue === null);
  }

  return sign * (leftValue - rightValue);
}

/**
 * Counts distinct values of a selected base column within a group's events.
 */
function countColumnDistinct(
  events: readonly FixtureEvent[],
  column: string,
  timezone: string,
): number {
  if (column === "name") {
    return events.length;
  }

  let format = TIMESTAMP_FORMATS.get(timezone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    });
    TIMESTAMP_FORMATS.set(timezone, format);
  }
  const distinct = new Set<string>();

  for (const event of events) {
    switch (column) {
      case "duration": {
        distinct.add(
          String(
            Math.round(
              (new Date(event.end).getTime() -
                new Date(event.start).getTime()) /
                60_000,
            ),
          ),
        );

        break;
      }
      case "end": {
        distinct.add(format.format(new Date(event.end)));

        break;
      }
      case "start": {
        distinct.add(format.format(new Date(event.start)));

        break;
      }
      // No default
    }
  }

  return distinct.size;
}

/**
 * Counts distinct sub-paths beneath a selected tag across a group's events.
 */
function countTagDistinct(
  events: readonly FixtureEvent[],
  tagKey: string,
  tree: CalendarApiTree,
): number {
  const prefixes = tree
    .appearances(tagKey)
    .map((appearance) => `${appearance.path} / `);

  if (prefixes.length === 0) {
    return 0;
  }

  const distinct = new Set<string>();

  for (const event of events) {
    for (const id of event.tagIds) {
      for (const appearance of tree.appearances(id)) {
        for (const prefix of prefixes) {
          if (appearance.path.startsWith(prefix)) {
            distinct.add(appearance.path.slice(prefix.length));
          }
        }
      }
    }
  }

  return distinct.size;
}

/**
 * First tag path beneath `tagKey` on an event for `TAG` sorting.
 */
function firstMatchingPath(
  event: FixtureEvent,
  tree: CalendarApiTree,
  tagKey: string,
): null | string {
  const paths: string[] = [];

  for (const id of event.tagIds) {
    if (id === tagKey || tree.ancestors(id).includes(tagKey)) {
      paths.push(tree.path(id));
    }
  }

  paths.sort((a, b) => NATURAL_COLLATOR.compare(a, b));

  return paths[0] ?? null;
}

/**
 * Whether a fixture tag allows filtering or grouping.
 */
function isFilterOrGroupAllowed(tag: FixtureTag): boolean {
  const hidden = tag.hiddenFrom ?? [];

  return !hidden.includes("filter") || !hidden.includes("group");
}

/**
 * Whether a string looks like a time key (`month_2026_03`, `during_day_2026_03_04`, etc.).
 */
function isTimeKey(value: string): boolean {
  const normalized = normalizeField(value);

  return (
    /^(?:end_|during_)?(?:year|month|week|day|weekday|hour)_.+/u.test(
      normalized,
    ) || /^duration_.+/u.test(normalized)
  );
}

/**
 * Every tag an event carries directly or via ancestors.
 */
function listEventTags(
  event: FixtureEvent,
  tree: CalendarApiTree,
): Set<string> {
  const tags = new Set<string>();

  for (const id of event.tagIds) {
    tags.add(id);

    for (const ancestor of tree.ancestors(id)) {
      tags.add(ancestor);
    }
  }

  return tags;
}

/**
 * Evaluates all top-level AND-ed `FilterItemInput` entries.
 */
function matchesAll(
  event: FixtureEvent,
  tree: CalendarApiTree,
  items: readonly FilterItemInput[],
): boolean {
  for (const item of items) {
    if (!matchesFilterItem(event, tree, item)) {
      return false;
    }
  }

  return true;
}

/**
 * Evaluates one `FilterItemInput` (rule or nested group).
 */
function matchesFilterItem(
  event: FixtureEvent,
  tree: CalendarApiTree,
  item: FilterItemInput,
): boolean {
  if (item.combinator !== undefined && item.combinator !== null) {
    const children = item.items ?? [];
    let held = item.combinator === "AND";

    for (const child of children) {
      const childHeld = matchesFilterItem(event, tree, child);

      if (item.combinator === "OR" && childHeld) {
        held = true;
        break;
      }

      if (item.combinator === "AND" && !childHeld) {
        held = false;
        break;
      }
    }

    return item.negated === true ? !held : held;
  }

  const field = item.field ?? "";
  const operator = item.operator ?? "IS_ANY_OF";
  const values = item.values ?? [];
  const isTagOperator = TAG_OPERATORS.has(operator);

  let held = true;

  if (field === "date" && values.length === 2) {
    const [from = "", to = ""] = values;
    const overlaps =
      readLocalDay(event.end, event.timezone) >= from &&
      readLocalDay(event.start, event.timezone) <= to;

    held = operator === "NOT_BETWEEN" ? !overlaps : overlaps;
  } else if (field === "text") {
    const needle = (values[0] ?? "").toLowerCase();
    const found = `${event.name} ${event.note}`.toLowerCase().includes(needle);

    held = operator === "NOT_CONTAINS" ? !found : found;
  } else if (field === "duration-minutes") {
    const minutes = Math.round(
      (new Date(event.end).getTime() - new Date(event.start).getTime()) /
        60_000,
    );

    held = matchesNumeric(minutes, operator, values);
  } else if (field === "hour" && !isTagOperator) {
    const hour = Number(readLocalHour(event.start, event.timezone));

    held = matchesNumeric(hour, operator, values);
  } else if (field === "weekday" && !isTagOperator) {
    const weekday = String(
      new Date(
        `${readLocalDay(event.start, event.timezone)}T00:00:00Z`,
      ).getUTCDay(),
    );
    const hasMatch = values.includes(weekday);

    held = operator === "IS_NONE_OF" ? !hasMatch : hasMatch;
  } else if (field === "duration" && !isTagOperator) {
    const minutes = Math.round(
      (new Date(event.end).getTime() - new Date(event.start).getTime()) /
        60_000,
    );
    const hasMatch = values.some((bucketName) => {
      const bucket = DURATION_BUCKETS.find(({ value }) => value === bucketName);

      return (
        bucket !== undefined &&
        minutes >= bucket.minimum &&
        minutes <= bucket.maximum
      );
    });

    held = operator === "IS_NONE_OF" ? !hasMatch : hasMatch;
  } else if (isTagOperator) {
    const eventTags = listEventTags(event, tree);
    const matchValue = (value: string): boolean =>
      isTimeKey(value) ? matchesTimeKey(event, value) : eventTags.has(value);

    if (operator === "HAS_ALL_OF") {
      held = values.every((value) => matchValue(value));
    } else if (operator === "IS_NONE_OF") {
      held = !values.some((value) => matchValue(value));
    } else {
      held = values.some((value) => matchValue(value));
    }
  }

  return item.negated === true ? !held : held;
}

/**
 * Evaluates a numeric operator (`EQ`, `NEQ`, `GT`, `GTE`, `LT`, `LTE`, `BETWEEN`, `NOT_BETWEEN`).
 */
function matchesNumeric(
  actual: number,
  operator: string,
  values: readonly string[],
): boolean {
  const first = Number(values[0]);
  const second = Number(values[1]);

  switch (operator) {
    case "BETWEEN": {
      return actual >= first && actual <= second;
    }
    case "EQ": {
      return actual === first;
    }
    case "GT": {
      return actual > first;
    }
    case "GTE": {
      return actual >= first;
    }
    case "LT": {
      return actual < first;
    }
    case "LTE": {
      return actual <= first;
    }
    case "NEQ": {
      return actual !== first;
    }
    case "NOT_BETWEEN": {
      return !(actual >= first && actual <= second);
    }
    default: {
      return true;
    }
  }
}

/**
 * Evaluates a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`).
 */
function matchesTimeKey(event: FixtureEvent, rawKey: string): boolean {
  const key = normalizeField(rawKey);
  const startDay = readLocalDay(event.start, event.timezone);
  const endDay = readLocalDay(event.end, event.timezone);

  if (key.startsWith("during_day_")) {
    const day = key.slice("during_day_".length).replaceAll("_", "-");

    return endDay >= day && startDay <= day;
  }

  if (key.startsWith("during_week_")) {
    const weekStart = key.slice("during_week_".length).replaceAll("_", "-");
    const weekEnd = new Date(
      Date.parse(`${weekStart}T00:00:00Z`) + 6 * 86_400_000,
    )
      .toISOString()
      .slice(0, 10);

    return endDay >= weekStart && startDay <= weekEnd;
  }

  if (key.startsWith("during_month_")) {
    const month = key.slice("during_month_".length).replaceAll("_", "-");

    return endDay.slice(0, 7) >= month && startDay.slice(0, 7) <= month;
  }

  if (key.startsWith("during_year_")) {
    const year = key.slice("during_year_".length);

    return endDay.slice(0, 4) >= year && startDay.slice(0, 4) <= year;
  }

  if (key.startsWith("end_")) {
    const rest = key.slice("end_".length);
    const separator = rest.indexOf("_");

    if (separator === -1) {
      return false;
    }

    const period = rest.slice(0, separator);
    const value = rest.slice(separator + 1);

    return readEdgeKey(event.end, event.timezone, period) === value;
  }

  if (key.startsWith("duration_")) {
    const bucketName = key.slice("duration_".length);
    const minutes = Math.round(
      (new Date(event.end).getTime() - new Date(event.start).getTime()) /
        60_000,
    );
    const bucket = DURATION_BUCKETS.find(({ value }) => value === bucketName);

    return (
      bucket !== undefined &&
      minutes >= bucket.minimum &&
      minutes <= bucket.maximum
    );
  }

  const separator = key.indexOf("_");

  if (separator === -1) {
    return false;
  }

  const period = key.slice(0, separator);
  const value = key.slice(separator + 1);

  return readEdgeKey(event.start, event.timezone, period) === value;
}

/**
 * Computes one group node's `values`: selected metrics, then `column:<column>`, then `tag:<key>`.
 */
function measureGroupBucket(
  bucket: GroupBucket,
  selection: ParsedSelection,
  tree: CalendarApiTree,
  timezone: string,
): MetricValueFieldsFragment[] {
  const result: MetricValueFieldsFragment[] = [];

  for (const metric of selection.metrics) {
    result.push(
      measureMetric(metric, bucket.events, tree, bucket.days ?? null),
    );
  }

  for (const column of selection.columns) {
    result.push({
      metric: `column:${column}`,
      previous: null,
      value: countColumnDistinct(bucket.events, column, timezone),
    });
  }

  for (const tag of selection.tags) {
    result.push({
      metric: `tag:${tag}`,
      previous: null,
      value: countTagDistinct(bucket.events, tag, tree),
    });
  }

  return result;
}

/**
 * Computes a catalog metric over a list of events.
 */
function measureMetric(
  slug: string,
  events: readonly FixtureEvent[],
  tree: CalendarApiTree,
  days: null | readonly [string, string],
): MetricValueFieldsFragment {
  const durations = events.map((event) =>
    Math.round(
      (new Date(event.end).getTime() - new Date(event.start).getTime()) /
        60_000,
    ),
  );
  const progressive = durations.filter((minutes) => minutes > 0);
  const totalDuration = durations.reduce((sum, minutes) => sum + minutes, 0);
  const starts = events.map((event) => new Date(event.start).getTime());

  let value: null | number;

  switch (slug) {
    case "average-duration": {
      value =
        progressive.length === 0
          ? null
          : progressive.reduce((sum, minutes) => sum + minutes, 0) /
            progressive.length;

      break;
    }
    case "count":
    case "events": {
      value = events.length;

      break;
    }
    case "covered-duration":
    case "duration": {
      value = totalDuration;

      break;
    }
    case "days-with-events": {
      value = new Set(
        events.map((event) => readLocalDay(event.start, event.timezone)),
      ).size;

      break;
    }
    case "first-start": {
      value = starts.length === 0 ? null : Math.min(...starts);

      break;
    }
    case "last-start": {
      value = starts.length === 0 ? null : Math.max(...starts);

      break;
    }
    case "longest-duration": {
      value = progressive.length === 0 ? null : Math.max(...progressive);

      break;
    }
    case "median-duration": {
      const sorted = progressive.toSorted((a, b) => a - b);
      const middle = Math.floor(sorted.length / 2);

      value =
        sorted.length === 0
          ? null
          : sorted.length % 2 === 1
            ? (sorted[middle] ?? null)
            : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;

      break;
    }
    case "perfective-events": {
      value = durations.filter((minutes) => minutes === 0).length;

      break;
    }
    case "progressive-events": {
      value = progressive.length;

      break;
    }
    case "shortest-duration": {
      value = progressive.length === 0 ? null : Math.min(...progressive);

      break;
    }
    case "unique-names": {
      value = new Set(events.map((event) => event.name)).size;

      break;
    }
    case "unique-tags": {
      const unique = new Set<string>();

      for (const event of events) {
        for (const tagId of event.tagIds) {
          if (tree.byId.has(tagId)) {
            unique.add(tagId);
          }
        }
      }

      value = unique.size;

      break;
    }
    default: {
      value = days === null ? totalDuration : events.length;
    }
  }

  return { metric: slug, previous: null, value };
}

/**
 * Normalizes legacy hyphenated `end-` / `during-` prefixes to underscore form.
 */
function normalizeField(field: string): string {
  if (field.startsWith("end-")) {
    return `end_${field.slice("end-".length)}`;
  }

  return field.startsWith("during-")
    ? `during_${field.slice("during-".length)}`
    : field;
}

/**
 * Orders ungrouped events by `sorting` levels in declared priority order.
 */
function orderUngroupedEvents(
  events: readonly FixtureEvent[],
  sorting: readonly SortLevelInput[],
  tree: CalendarApiTree,
): FixtureEvent[] {
  if (sorting.length === 0) {
    return [...events];
  }

  return events.toSorted((left, right) => {
    for (const level of sorting) {
      const sign = level.sortDirection === "DESC" ? -1 : 1;

      if (level.sortKey === "TAG" && typeof level.tag === "string") {
        const leftPath = firstMatchingPath(left, tree, level.tag);
        const rightPath = firstMatchingPath(right, tree, level.tag);

        if (leftPath !== rightPath) {
          if (leftPath === null) {
            return 1;
          }

          if (rightPath === null) {
            return -1;
          }

          return sign * NATURAL_COLLATOR.compare(leftPath, rightPath);
        }
      } else if (level.sortKey === "METRIC") {
        const metric = level.metric ?? "";
        const first = readEventMetricValue(left, metric);
        const second = readEventMetricValue(right, metric);

        if (first !== undefined && second !== undefined && first !== second) {
          return sign * (first < second ? -1 : 1);
        }
      }
    }

    return 0;
  });
}

/**
 * Parses `during_day_YYYY_MM_DD` / `during_week_YYYY_MM_DD` / `during_month_YYYY_MM` / `during_year_YYYY` to day bounds.
 */
function parseDuringKeyDays(
  key: string,
  overlapDates: null | readonly [string, string],
): readonly [string, string] | undefined {
  let bounds: [string, string] | undefined;

  if (key.startsWith("during_day_")) {
    const day = key.slice("during_day_".length).replaceAll("_", "-");

    bounds = [day, day];
  } else if (key.startsWith("during_week_")) {
    const weekStart = key.slice("during_week_".length).replaceAll("_", "-");
    const weekEnd = new Date(
      Date.parse(`${weekStart}T00:00:00Z`) + 6 * 86_400_000,
    )
      .toISOString()
      .slice(0, 10);

    bounds = [weekStart, weekEnd];
  } else if (key.startsWith("during_month_")) {
    const month = key.slice("during_month_".length).replaceAll("_", "-");

    bounds = [`${month}-01`, `${month}-31`];
  } else if (key.startsWith("during_year_")) {
    const year = key.slice("during_year_".length);

    bounds = [`${year}-01-01`, `${year}-12-31`];
  }

  if (bounds === undefined || overlapDates === null) {
    return bounds;
  }

  return [
    bounds[0].localeCompare(overlapDates[0]) > 0 ? bounds[0] : overlapDates[0],
    bounds[1].localeCompare(overlapDates[1]) < 0 ? bounds[1] : overlapDates[1],
  ];
}

/**
 * Validates and splits `SelectionItemInput[]` into columns, tags, and metrics.
 */
function parseSelection(
  items: readonly SelectionItemInput[],
  tree: CalendarApiTree,
): ParsedSelection {
  const columns: string[] = [];
  const metrics: string[] = [];
  const tags: string[] = [];

  for (const item of items) {
    if (item.column !== undefined && item.column !== null) {
      columns.push(item.column);
    } else if (item.metric !== undefined && item.metric !== null) {
      metrics.push(item.metric);
    } else if (item.tag !== undefined && item.tag !== null) {
      if (item.tag.startsWith("tag:")) {
        throw new Error(
          `Tag keys must not use the "tag:" prefix: "${item.tag}".`,
        );
      }

      const tag = tree.byId.get(item.tag);

      if (tag === undefined) {
        throw new Error(`Unknown tag "${item.tag}".`);
      }

      if ((tag.hiddenFrom ?? []).includes("select")) {
        throw new Error(
          `The tag ${item.tag} cannot be selected: its isSelectable flag is off.`,
        );
      }

      tags.push(item.tag);
    }
  }

  return {
    columns: [...new Set(columns)],
    metrics: [...new Set(metrics)],
    tags: [...new Set(tags)],
  };
}

/**
 * Derived group keys for one event and normalized period field.
 */
function readDerivedKeys(
  event: FixtureEvent,
  field: string,
  overlapDates: null | readonly [string, string],
): string[] {
  if (field.startsWith("during_")) {
    const period = field.slice("during_".length);
    const startDay = readLocalDay(event.start, event.timezone);
    const endDay = readLocalDay(event.end, event.timezone);
    const from =
      overlapDates !== null && overlapDates[0] > startDay
        ? overlapDates[0]
        : startDay;
    const to =
      overlapDates !== null && overlapDates[1] < endDay
        ? overlapDates[1]
        : endDay;
    const keys: string[] = [];

    if (period === "day") {
      for (
        let day = from;
        day <= to;
        day = new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000)
          .toISOString()
          .slice(0, 10)
      ) {
        keys.push(`during_day_${day.replaceAll("-", "_")}`);
      }

      return keys;
    }

    if (period === "week") {
      const startInstant = Date.parse(`${from}T00:00:00Z`);
      const weekOffset = new Date(startInstant).getUTCDay() * 86_400_000;

      for (
        let weekStart = new Date(startInstant - weekOffset)
          .toISOString()
          .slice(0, 10);
        from <= to && weekStart <= to;
        weekStart = new Date(
          Date.parse(`${weekStart}T00:00:00Z`) + 7 * 86_400_000,
        )
          .toISOString()
          .slice(0, 10)
      ) {
        keys.push(`during_week_${weekStart.replaceAll("-", "_")}`);
      }

      return keys;
    }

    if (period === "month") {
      for (
        let current = `${from.slice(0, 7)}-01`;
        current <= to;
        current = new Date(
          Date.UTC(Number(current.slice(0, 4)), Number(current.slice(5, 7)), 1),
        )
          .toISOString()
          .slice(0, 10)
      ) {
        keys.push(`during_month_${current.slice(0, 7).replaceAll("-", "_")}`);
      }

      return keys;
    }

    if (period === "year") {
      for (
        let year = Number(from.slice(0, 4));
        year <= Number(to.slice(0, 4));
        year += 1
      ) {
        keys.push(`during_year_${String(year)}`);
      }

      return keys;
    }
  }

  const isEnd = field.startsWith("end_");
  const prefix = isEnd ? "end_" : "";
  const period = isEnd ? field.slice("end_".length) : field;
  const instant = isEnd ? event.end : event.start;
  const day = readLocalDay(instant, event.timezone);
  const date = new Date(`${day}T00:00:00Z`);

  switch (period) {
    case "day": {
      return [`${prefix}day_${day.replaceAll("-", "_")}`];
    }
    case "duration": {
      const minutes = Math.round(
        (new Date(event.end).getTime() - new Date(event.start).getTime()) /
          60_000,
      );
      const bucket = DURATION_BUCKETS.find(
        ({ maximum, minimum }) => minutes >= minimum && minutes <= maximum,
      );

      return [`duration_${bucket?.value ?? "instant"}`];
    }
    case "hour": {
      return [`${prefix}hour_${readLocalHour(instant, event.timezone)}`];
    }
    case "month": {
      return [`${prefix}month_${day.slice(0, 7).replaceAll("-", "_")}`];
    }
    case "week": {
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());

      return [
        `${prefix}week_${date.toISOString().slice(0, 10).replaceAll("-", "_")}`,
      ];
    }
    case "weekday": {
      return [`${prefix}weekday_${String(date.getUTCDay())}`];
    }
    default: {
      return [`${prefix}year_${day.slice(0, 4)}`];
    }
  }
}

/**
 * Raw time key value (without `<period>_` prefix) for an instant and period.
 */
function readEdgeKey(
  instant: string,
  timezone: string,
  period: string,
): string {
  const day = readLocalDay(instant, timezone);
  const date = new Date(`${day}T00:00:00Z`);

  switch (period) {
    case "day": {
      return day.replaceAll("-", "_");
    }
    case "hour": {
      return readLocalHour(instant, timezone);
    }
    case "month": {
      return day.slice(0, 7).replaceAll("-", "_");
    }
    case "week": {
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());

      return date.toISOString().slice(0, 10).replaceAll("-", "_");
    }
    case "weekday": {
      return String(date.getUTCDay());
    }
    default: {
      return day.slice(0, 4);
    }
  }
}

/**
 * Reads a sortable base metric value from one event.
 */
function readEventMetricValue(
  event: FixtureEvent,
  metric: string,
): number | string | undefined {
  switch (metric) {
    case "duration": {
      return Math.round(
        (new Date(event.end).getTime() - new Date(event.start).getTime()) /
          60_000,
      );
    }
    case "end": {
      return event.end;
    }
    case "name": {
      return event.name;
    }
    case "start": {
      return event.start;
    }
    default: {
      return undefined;
    }
  }
}

/**
 * Local day `YYYY-MM-DD` in the event's timezone.
 */
function readLocalDay(instant: string, timezone: string): string {
  let format = DAY_FORMATS.get(timezone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-CA", {
      day: "2-digit",
      month: "2-digit",
      timeZone: timezone,
      year: "numeric",
    });
    DAY_FORMATS.set(timezone, format);
  }

  return format.format(new Date(instant));
}

/**
 * Local hour `00..23` in the event's timezone.
 */
function readLocalHour(instant: string, timezone: string): string {
  let format = HOUR_FORMATS.get(timezone);

  if (format === undefined) {
    format = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: timezone,
    });
    HOUR_FORMATS.set(timezone, format);
  }

  return format.format(new Date(instant));
}

/**
 * Extracts overlap date bounds from a top-level positive `date` rule.
 */
function readOverlapDates(
  items: readonly FilterItemInput[],
): null | readonly [string, string] {
  for (const item of items) {
    if (
      item.field === "date" &&
      item.operator === "BETWEEN" &&
      item.negated !== true &&
      item.values?.length === 2
    ) {
      const [first, last] = item.values;

      if (first !== undefined && last !== undefined) {
        return [first, last];
      }
    }
  }

  return null;
}

/**
 * Shapes one event into `CalendarEventFieldsFragment` according to `selection`.
 */
function shapeEvent(
  event: FixtureEvent,
  tree: CalendarApiTree,
  selection: ParsedSelection,
): NonNullable<
  CalendarEventsResultFieldsFragment["eventPage"]
>["nodes"][number] {
  const minutes = Math.round(
    (new Date(event.end).getTime() - new Date(event.start).getTime()) / 60_000,
  );
  const selectedPaths =
    selection.tags.length === 0
      ? undefined
      : selection.tags.flatMap((id) =>
          tree.appearances(id).map((appearance) => appearance.path),
        );

  return {
    durationMinutes:
      selection.columns.length === 0 || selection.columns.includes("duration")
        ? minutes
        : null,
    end: event.end,
    id: event.id,
    name:
      selection.columns.length === 0 || selection.columns.includes("name")
        ? event.name
        : null,
    note: event.note,
    start: event.start,
    startLocalDay: readLocalDay(event.start, event.timezone),
    startLocalHour: Number(readLocalHour(event.start, event.timezone)),
    tags: event.tagIds
      .flatMap((id) => {
        const hidden = tree.byId.get(id)?.hiddenFrom ?? [];

        if (hidden.includes("select")) {
          return [];
        }

        return tree.appearances(id).map((appearance) => ({
          depth: appearance.depth,
          id,
          name: tree.byId.get(id)?.name ?? id,
          path: appearance.path,
        }));
      })
      .filter(
        (tag) =>
          selectedPaths === undefined ||
          selectedPaths.some(
            (path) => tag.path === path || tag.path.startsWith(`${path} / `),
          ),
      )
      .toSorted((left, right) => left.path.localeCompare(right.path)),
    timezone: event.timezone,
  };
}

/**
 * Sorts group buckets by `SortLevelInput[]`.
 */
function sortGroupBuckets(
  buckets: readonly GroupBucket[],
  sorting: readonly SortLevelInput[],
  tree: CalendarApiTree,
): GroupBucket[] {
  if (sorting.length === 0) {
    return [...buckets];
  }

  return buckets.toSorted((left, right) => {
    for (const level of sorting) {
      const sign = level.sortDirection === "DESC" ? -1 : 1;

      if (level.sortKey === "TAG") {
        if (left.key === null || right.key === null) {
          const nullOrder =
            Number(left.key === null) - Number(right.key === null);

          if (nullOrder !== 0) {
            return sign * nullOrder;
          }
        }

        const result = NATURAL_COLLATOR.compare(left.rank, right.rank);

        if (result !== 0) {
          return sign * result;
        }
      } else {
        const metric = level.metric ?? "count";
        const result = compareGroupMetric(left, right, metric, sign, tree);

        if (result !== 0) {
          return result;
        }
      }
    }

    return 0;
  });
}

/**
 * Normalizes nullable GraphQL grouping input into a list of string arrays.
 */
function toGroupingMatrix(
  value: CalendarEventsQueryVariables["grouping"],
): string[][] {
  if (value === null || value === undefined) {
    return [];
  }

  const matrix: string[][] = [];
  const flat: string[] = [];

  for (const item of value) {
    if (Array.isArray(item)) {
      matrix.push([...item]);
    } else {
      flat.push(item);
    }
  }

  return flat.length > 0 ? [flat, ...matrix] : matrix;
}

/**
 * Normalizes nullable GraphQL array-or-single input into an array.
 */
function toList<TItem extends object>(
  value: null | readonly TItem[] | TItem | undefined,
): readonly TItem[] {
  if (value === null || value === undefined) {
    return [];
  }

  const isReadonlyArray = (
    candidate: readonly TItem[] | TItem,
  ): candidate is readonly TItem[] => Array.isArray(candidate);

  return isReadonlyArray(value) ? value : [value];
}

/**
 * Validates every item in a `filtering` tree up front before iterating events.
 */
function validateFiltering(
  items: readonly FilterItemInput[],
  tree: CalendarApiTree,
): void {
  for (const item of items) {
    validateFilterItem(item, tree);
  }
}

/**
 * Validates one `FilterItemInput` rule or nested group against tag flags and prefixes.
 */
function validateFilterItem(
  item: FilterItemInput,
  tree: CalendarApiTree,
): void {
  if (item.combinator !== undefined && item.combinator !== null) {
    validateFiltering(item.items ?? [], tree);

    return;
  }

  const field = item.field ?? "";

  if (field.startsWith("tag:")) {
    throw new Error(`Tag keys must not use the "tag:" prefix: "${field}".`);
  }

  const operator = item.operator ?? "IS_ANY_OF";
  const values = item.values ?? [];
  const isCalendarField = CALENDAR_FIELD_IDS.has(field);
  const isPeriodField = TIME_PERIOD_IDS.has(normalizeField(field));
  const isTagOperator = TAG_OPERATORS.has(operator);

  if (!isCalendarField && isTagOperator) {
    for (const value of values) {
      if (value.startsWith("tag:")) {
        throw new Error(`Tag keys must not use the "tag:" prefix: "${value}".`);
      }
    }
  }

  if (field.length > 0 && !isCalendarField && !isPeriodField) {
    assertTagAllowed(field, tree, isTagOperator, values);
  }

  if (!isCalendarField && !isPeriodField && isTagOperator) {
    for (const value of values) {
      const tag = tree.byId.get(value);

      if (tag !== undefined && !isFilterOrGroupAllowed(tag)) {
        throw new Error(
          `The tag ${value} cannot be filtered by: its isFilterable and isGroupable flags are off.`,
        );
      }
    }
  }
}

/**
 * Validates every level in `grouping` against prefixes, existence, and `isGroupable`.
 */
function validateGrouping(
  grouping: readonly (readonly string[])[],
  tree: CalendarApiTree,
): void {
  for (const level of grouping) {
    if (level.length === 0) {
      throw new Error(
        "A grouping level must contain at least one tag or time key.",
      );
    }

    for (const entry of level) {
      if (entry.startsWith("tag:")) {
        throw new Error(`Tag keys must not use the "tag:" prefix: "${entry}".`);
      }

      if (TIME_PERIOD_IDS.has(normalizeField(entry)) || isTimeKey(entry)) {
        continue;
      }

      const tag = tree.byId.get(entry);

      if (tag === undefined) {
        if (VIEW_TAG_KEYS.has(entry)) {
          continue;
        }

        throw new Error(`Unknown grouping entry "${entry}".`);
      }

      if ((tag.hiddenFrom ?? []).includes("group")) {
        throw new Error(
          `The tag ${entry} cannot be grouped by: its isGroupable flag is off.`,
        );
      }
    }
  }
}
