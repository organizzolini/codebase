import {
  DERIVED_KEY_FORMATS,
  NATURAL_COLLATOR,
} from "../../../src/components/layouts/components/layout-calendar/hooks/use-layout-calendar-groups/use-layout-calendar-groups.constants";
import { VIEWS } from "../../../src/components/query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/calendar-views.constants";
import { PERIODS_BY_SLUG } from "../../../src/components/query-bar/hooks/use-group-query/event-groups.constants";
import { METRIC_CATALOG_FIXTURE } from "../../metrics/metric-catalog-fixture";
import { ROOT_SLUG } from "../calendar-builders";

import type {
  CalendarEventsResultFieldsFragment,
  SortingFacetInput,
} from "../../../src/graphql/generated/operations";
import type { FixtureAttribute, FixtureEvent } from "../calendar-fixture";
import type { MockCall, MockRule } from "./calendar-request";

// 🏷️ Types

/**
 * Attribute lookups over the fixture's fields and values.
 */
export interface CalendarApiAttributes {
  byId: ReadonlyMap<string, FixtureAttribute>;
  /** Field rank then value rank, as one sortable text. */
  rank: (id: string) => string;
}

/**
 * One group as the API answers it.
 */
type CalendarGroupNode = NonNullable<
  CalendarEventsResultFieldsFragment["groupPage"]
>["nodes"][number];

/**
 * One value as the API answers it.
 */
type CalendarValue = CalendarGroupNode["values"][number];

/**
 * One group bucket before sorting and pagination.
 */
interface GroupBucket {
  events: FixtureEvent[];
  key: null | string;
  label: string;
  rank: string;
}

/**
 * Parsed `calendarEvents` selection buckets.
 */
interface ParsedSelection {
  attributes: string[];
  columns: string[];
  metrics: string[];
}

/** The facets a group's days or months are counted by. */
const PERIOD_FACETS = [
  ["day", "end-day"],
  ["month", "end-month"],
] as const;

const CALENDAR_FIELD_IDS = new Set([
  "date",
  "duration",
  "hour",
  "text",
  "weekday",
]);

const TIME_PERIOD_IDS = new Set(
  ["", "end-"].flatMap((prefix) =>
    [
      "century",
      "day",
      "decade",
      "hour",
      "month",
      "week",
      "weekday",
      "year",
    ].map((period) => `${prefix}${period}`),
  ),
);

const DISCRETE_FILTER_OPERATORS = new Set(["IS_ANY_OF", "IS_NONE_OF"]);

const CATALOG_SLUGS = new Set(
  METRIC_CATALOG_FIXTURE.metrics.map((metric) => metric.slug),
);

const VIEW_GROUP_KEYS: ReadonlySet<string> = new Set(
  VIEWS.flatMap(({ search }) => search.grouping?.facets ?? []),
);
const COLUMN_NAMES: ReadonlySet<string> = new Set([
  "duration",
  "end",
  "name",
  "start",
]);

const RESERVED_SORT_FIELDS: ReadonlySet<string> = new Set([
  "count",
  "duration",
  "end",
  "group",
  "name",
  "start",
]);

const DAY_FORMATS = new Map<string, Intl.DateTimeFormat>();
const HOUR_FORMATS = new Map<string, Intl.DateTimeFormat>();
const TIMESTAMP_FORMATS = new Map<string, Intl.DateTimeFormat>();

/**
 * Evaluates one `calendarEvents` call against the fixture events and attributes.
 */
export function answerCalendarEvents(
  events: readonly FixtureEvent[],
  attributes: CalendarApiAttributes,
  variables: MockCall,
): CalendarEventsResultFieldsFragment {
  const filtering = toList(variables.filtering);
  const grouping = toGroupingMatrix(variables.grouping);
  const sorting = toList(variables.sorting);

  validateFiltering(filtering, attributes);
  validateGrouping(grouping, attributes);
  validateSorting(sorting, attributes);

  const selection = parseSelection(variables.selection ?? [], attributes);
  const filtered = events
    .filter((event) => matchesAll(event, attributes, filtering))
    .toSorted(
      (left, right) =>
        left.start.localeCompare(right.start) ||
        left.name.localeCompare(right.name),
    );
  const timezone = events[0]?.timezone ?? "UTC";
  const page = variables.pagination ?? { page: 1, size: 100 };
  const { size } = page;

  if (grouping.length === 0 && selection.metrics.length > 0) {
    const values = selection.metrics.map((metric) =>
      measureMetric(metric, filtered, attributes),
    );

    return {
      eventPage: null,
      groupPage: {
        nodes: [{ facets: [], values }],
        pageInfo: { count: 1, page: 1, size },
        totalCount: 1,
      },
      timezone,
    };
  }

  if (grouping.length > 0) {
    const nodes = buildGroupNodes(filtered, {
      attributes,
      grouping,
      selection,
      sorting,
      timezone,
    });
    const count = Math.max(1, Math.ceil(nodes.length / size));
    const current = Math.min(page.page, count);
    const from = (current - 1) * size;

    return {
      eventPage: null,
      groupPage: {
        nodes: nodes.slice(from, from + size),
        pageInfo: { count, page: current, size },
        totalCount: nodes.length,
      },
      timezone,
    };
  }

  const orderedEvents = orderUngroupedEvents(filtered, sorting, attributes);
  const count = Math.max(1, Math.ceil(orderedEvents.length / size));
  const current = Math.min(page.page, count);
  const from = (current - 1) * size;

  return {
    eventPage: {
      nodes: orderedEvents
        .slice(from, from + size)
        .map((event) => shapeEvent(event, attributes, selection)),
      pageInfo: { count, page: current, size },
      totalCount: orderedEvents.length,
    },
    groupPage: null,
    timezone,
  };
}

// 🌎 Public Functions

/**
 * Validates and filters fixture events by `calendarEvents`-style `filtering`.
 */
export function filterCalendarFixtureEvents(
  events: readonly FixtureEvent[],
  attributes: CalendarApiAttributes,
  rawFiltering: MockCall["filtering"],
): FixtureEvent[] {
  const filtering = toList(rawFiltering);

  validateFiltering(filtering, attributes);

  return events.filter((event) => matchesAll(event, attributes, filtering));
}

/**
 * Whether a selected or sorted name is a metric.
 */
export function isMetricName(name: string): boolean {
  return CATALOG_SLUGS.has(name) || name === "total-duration";
}

/**
 * Every key an event answers to: its values and their fields.
 */
export function listEventAttributes(
  event: FixtureEvent,
  attributes: CalendarApiAttributes,
): Set<string> {
  return new Set(
    event.attributeIds.flatMap((id) => {
      const field = attributes.byId.get(id)?.parentId ?? null;

      return field === null ? [id] : [id, field];
    }),
  );
}

// 🔏 Private Functions

/**
 * What each menu offers of an attribute: a field all of them, a value only Filter and Group.
 */
export function toFlags(attribute: FixtureAttribute): {
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
} {
  const hidden = attribute.hiddenFrom ?? [];
  const isField = attribute.parentId === null;

  return {
    isDefaultGroup:
      attribute.id === "event-type" && !hidden.includes("default"),
    isFilterable: !hidden.includes("filter"),
    isGroupable: isField && !hidden.includes("group"),
    isSelectable: isField && !hidden.includes("select"),
    isSortable: isField && !hidden.includes("sort"),
  };
}

/**
 * Splits events by their start or end day or month, an open edge under the null key.
 */
function buildEdgeBuckets(
  events: readonly FixtureEvent[],
  field: (typeof PERIOD_FACETS)[number][number],
): GroupBucket[] {
  const open = events.filter((event) =>
    field.startsWith("end-") ? event.isEndOpen : event.isStartOpen,
  );
  const dated = buildPeriodBuckets(
    events.filter((event) => !open.includes(event)),
    field,
  );

  return open.length === 0
    ? dated
    : [...dated, { events: open, key: null, label: "Other", rank: "" }];
}

/**
 * Builds first-facet group buckets from one grouping facet's entries.
 */
function buildGroupBuckets(
  events: readonly FixtureEvent[],
  attributes: CalendarApiAttributes,
  entries: readonly string[],
): GroupBucket[] {
  for (const entry of entries) {
    if (entry.startsWith("attribute:")) {
      throw new Error(
        `Attribute keys must not use the "attribute:" prefix: "${entry}".`,
      );
    }
  }

  if (entries.length === 1 && entries[0] !== undefined) {
    const [entry] = entries;

    if (TIME_PERIOD_IDS.has(entry)) {
      return buildPeriodBuckets(events, entry);
    }

    if (isTimeKey(entry)) {
      return buildPickedBuckets(events, attributes, [entry]);
    }

    const values = [...attributes.byId.values()].filter(
      (attribute) => attribute.parentId === entry,
    );

    if (values.length > 0) {
      return buildPickedBuckets(
        events,
        attributes,
        values.map((value) => value.id),
      );
    }

    return buildPickedBuckets(events, attributes, [entry]);
  }

  return buildPickedBuckets(events, attributes, entries);
}

/**
 * The groups of one facet, split by its events' start and end days or months when those follow it, and by no other facet.
 */
function buildGroupNodes(
  events: readonly FixtureEvent[],
  context: Readonly<{
    attributes: CalendarApiAttributes;
    grouping: readonly (readonly string[])[];
    selection: ParsedSelection;
    sorting: readonly SortingFacetInput[];
    timezone: string;
  }>,
): CalendarGroupNode[] {
  const { attributes, grouping, selection, sorting, timezone } = context;
  const [firstFacet = [], ...deeper] = grouping;
  const edges = PERIOD_FACETS.find(
    (facets) => deeper.flat().join(",") === facets.join(","),
  );

  if (deeper.length > 0 && edges === undefined) {
    throw new Error("The web asks for one facet, or one and its periods.");
  }

  const ordered = sortGroupBuckets(
    buildGroupBuckets(events, attributes, firstFacet),
    sorting,
    attributes,
  );

  return ordered.flatMap((bucket) => {
    const facet = { key: bucket.key, label: bucket.label };

    if (edges === undefined) {
      return [
        {
          facets: [facet],
          values: measureGroupBucket(bucket, selection, attributes, timezone),
        },
      ];
    }

    const [start, end] = edges;

    return buildEdgeBuckets(bucket.events, start).flatMap((started) =>
      buildEdgeBuckets(started.events, end).map((ended) => ({
        facets: [
          facet,
          { key: started.key, label: started.label },
          { key: ended.key, label: ended.label },
        ],
        values: measureGroupBucket(ended, selection, attributes, timezone),
      })),
    );
  });
}

/**
 * Groups events by a derived time period (`year`, `month`, `end-day`, etc.).
 */
function buildPeriodBuckets(
  events: readonly FixtureEvent[],
  field: string,
): GroupBucket[] {
  const buckets = new Map<string, GroupBucket>();

  for (const event of events) {
    const keys = readDerivedKeys(event, field);

    for (const key of keys) {
      const existing = buckets.get(key);

      if (existing === undefined) {
        const period = PERIODS_BY_SLUG.get(field);
        const format =
          period === undefined ? undefined : DERIVED_KEY_FORMATS[period];
        const rawValue = key.startsWith(`${field}-`)
          ? key.slice(field.length + 1)
          : key;
        const formattedInput = rawValue;

        buckets.set(key, {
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
 * Groups events into explicitly picked attributes or time keys, omitting empty groups
 * and omitting `Other` when every event matched.
 */
function buildPickedBuckets(
  events: readonly FixtureEvent[],
  attributes: CalendarApiAttributes,
  entries: readonly string[],
): GroupBucket[] {
  const buckets = new Map<string, GroupBucket>();
  const unmatched: FixtureEvent[] = [];

  for (const event of events) {
    const carried = listEventAttributes(event, attributes);
    let matched = false;

    for (const entry of entries) {
      const hit = isTimeKey(entry)
        ? matchesTimeKey(event, entry)
        : carried.has(entry);

      if (!hit) {
        continue;
      }

      matched = true;

      const existing = buckets.get(entry);

      if (existing === undefined) {
        const label = isTimeKey(entry)
          ? entry
          : (attributes.byId.get(entry)?.name ?? entry);
        const rank = isTimeKey(entry) ? entry : attributes.rank(entry);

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

/**
 * Compares two group buckets by a reserved or catalog metric slug.
 */
function compareGroupMetric(
  left: GroupBucket,
  right: GroupBucket,
  metric: string,
  sign: number,
  attributes: CalendarApiAttributes,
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
  const leftValue = measureMetric(slug, left.events, attributes).value;
  const rightValue = measureMetric(slug, right.events, attributes).value;

  if (leftValue === null || rightValue === null) {
    return Number(leftValue === null) - Number(rightValue === null);
  }

  return sign * (leftValue - rightValue);
}

/**
 * Counts the distinct values of a field a group's events carry.
 */
function countAttributeDistinct(
  events: readonly FixtureEvent[],
  field: string,
  attributes: CalendarApiAttributes,
): number {
  return new Set(
    events.flatMap((event) =>
      event.attributeIds.filter(
        (id) => attributes.byId.get(id)?.parentId === field,
      ),
    ),
  ).size;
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
 * The rank of an event's first value of a field, for `ATTRIBUTE` sorting.
 */
function firstMatchingRank(
  event: FixtureEvent,
  attributes: CalendarApiAttributes,
  field: string,
): null | string {
  return (
    event.attributeIds
      .filter((id) => attributes.byId.get(id)?.parentId === field)
      .map((id) => attributes.rank(id))
      .toSorted()[0] ?? null
  );
}

/**
 * Whether a string looks like a time key (`month-2026-03`, `end-day-2026-03-04`, etc.).
 */
function isTimeKey(value: string): boolean {
  return /^(?:end-)?(?:century|decade|year|month|week|day|weekday|hour)-\d.*/u.test(
    value,
  );
}

/**
 * Evaluates all top-level AND-ed `MockRule` entries.
 */
function matchesAll(
  event: FixtureEvent,
  attributes: CalendarApiAttributes,
  items: readonly MockRule[],
): boolean {
  for (const item of items) {
    if (!matchesFilterItem(event, attributes, item)) {
      return false;
    }
  }

  return true;
}

/**
 * Evaluates one `MockRule` (rule or nested group).
 */
function matchesFilterItem(
  event: FixtureEvent,
  attributes: CalendarApiAttributes,
  item: MockRule,
): boolean {
  if (item.combinator !== undefined) {
    const children = item.items ?? [];
    let held = item.combinator === "AND";

    for (const child of children) {
      const childHeld = matchesFilterItem(event, attributes, child);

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
  const isAttributeOperator = DISCRETE_FILTER_OPERATORS.has(operator);

  let held = true;

  if (operator === "ANY" || operator === "ALL_OF") {
    const eventAttributes = listEventAttributes(event, attributes);

    held =
      operator === "ALL_OF"
        ? values.every((value) => eventAttributes.has(value))
        : [...eventAttributes].some(
            (id) =>
              // Every fixture attribute is under the one root.
              (field === ROOT_SLUG ||
                attributes.byId.get(id)?.parentId === field) &&
              !values.includes(id),
          );
  } else if (field === "date" && values.length === 2) {
    const [from = "", to = ""] = values;
    // An open edge overlaps every day past it.
    const overlaps =
      (event.isEndOpen === true ||
        readLocalDay(event.end, event.timezone) >= from) &&
      (event.isStartOpen === true ||
        readLocalDay(event.start, event.timezone) <= to);

    held = operator === "NOT_BETWEEN" ? !overlaps : overlaps;
  } else if (field === "text") {
    const needle = (values[0] ?? "").toLowerCase();
    const found = `${event.name} ${event.note}`.toLowerCase().includes(needle);

    held = operator === "NOT_CONTAINS" ? !found : found;
  } else if (field === "duration" && !isAttributeOperator) {
    const minutes = Math.round(
      (new Date(event.end).getTime() - new Date(event.start).getTime()) /
        60_000,
    );

    held = matchesNumeric(minutes, operator, values);
  } else if (field === "hour" && !isAttributeOperator) {
    const hour = Number(readLocalHour(event.start, event.timezone));

    held = matchesNumeric(hour, operator, values);
  } else if (field === "weekday" && !isAttributeOperator) {
    const weekday = String(
      new Date(
        `${readLocalDay(event.start, event.timezone)}T00:00:00Z`,
      ).getUTCDay(),
    );
    const hasMatch = values.includes(weekday);

    held = operator === "IS_NONE_OF" ? !hasMatch : hasMatch;
  } else if (isAttributeOperator) {
    const eventAttributes = listEventAttributes(event, attributes);
    const matchValue = (value: string): boolean =>
      isTimeKey(value)
        ? matchesTimeKey(event, value)
        : eventAttributes.has(value);

    held =
      operator === "IS_NONE_OF"
        ? !values.some((value) => matchValue(value))
        : values.some((value) => matchValue(value));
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
 * Evaluates a time key (`<period>-<value>`, `end-<period>-<value>`).
 */
function matchesTimeKey(event: FixtureEvent, key: string): boolean {
  if (key.startsWith("end-")) {
    const rest = key.slice("end-".length);
    const separator = rest.indexOf("-");

    if (separator === -1) {
      return false;
    }

    const period = rest.slice(0, separator);
    const value = rest.slice(separator + 1);

    return readEdgeKey(event.end, event.timezone, period) === value;
  }

  const separator = key.indexOf("-");

  if (separator === -1) {
    return false;
  }

  const period = key.slice(0, separator);
  const value = key.slice(separator + 1);

  return readEdgeKey(event.start, event.timezone, period) === value;
}

/**
 * Computes one group node's `values`: selected metrics, then `column:<column>`, then `attribute:<key>`.
 */
function measureGroupBucket(
  bucket: GroupBucket,
  selection: ParsedSelection,
  attributes: CalendarApiAttributes,
  timezone: string,
): CalendarValue[] {
  const result: CalendarValue[] = [];

  for (const metric of selection.metrics) {
    result.push(measureMetric(metric, bucket.events, attributes));
  }

  for (const column of selection.columns) {
    result.push({
      field: column,
      value: countColumnDistinct(bucket.events, column, timezone),
    });
  }

  for (const attribute of selection.attributes) {
    result.push({
      field: attribute,
      value: countAttributeDistinct(bucket.events, attribute, attributes),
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
  attributes: CalendarApiAttributes,
): CalendarValue {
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

  switch (slug === "total-duration" ? "duration" : slug) {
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
    case "unique-attributes": {
      const unique = new Set<string>();

      for (const event of events) {
        for (const attributeId of event.attributeIds) {
          if (attributes.byId.has(attributeId)) {
            unique.add(attributeId);
          }
        }
      }

      value = unique.size;

      break;
    }
    case "unique-names": {
      value = new Set(events.map((event) => event.name)).size;

      break;
    }
    default: {
      value = totalDuration;
    }
  }

  return { field: slug, value };
}

/**
 * Orders ungrouped events by `sorting` facets in declared priority order.
 */
function orderUngroupedEvents(
  events: readonly FixtureEvent[],
  sorting: readonly SortingFacetInput[],
  attributes: CalendarApiAttributes,
): FixtureEvent[] {
  if (sorting.length === 0) {
    return [...events];
  }

  return events.toSorted((left, right) => {
    for (const { field, order } of sorting) {
      const sign = order === "DESCENDING" ? -1 : 1;

      if (attributes.byId.has(field)) {
        const leftRank = firstMatchingRank(left, attributes, field);
        const rightRank = firstMatchingRank(right, attributes, field);

        if (leftRank !== rightRank) {
          if (leftRank === null) {
            return 1;
          }

          if (rightRank === null) {
            return -1;
          }

          return sign * NATURAL_COLLATOR.compare(leftRank, rightRank);
        }
      } else {
        const first = readEventMetricValue(left, field);
        const second = readEventMetricValue(right, field);

        if (first !== undefined && second !== undefined && first !== second) {
          return sign * (first < second ? -1 : 1);
        }
      }
    }

    return 0;
  });
}

/**
 * Validates and splits selected names into columns, attributes and metrics: a column first, then an attribute, then a metric.
 */
function parseSelection(
  names: readonly string[] | string,
  attributes: CalendarApiAttributes,
): ParsedSelection {
  const columns: string[] = [];
  const metrics: string[] = [];
  const fields: string[] = [];

  for (const name of new Set([names].flat())) {
    if (COLUMN_NAMES.has(name)) {
      columns.push(name);
      continue;
    }

    if (name.startsWith("attribute:")) {
      throw new Error(
        `Attribute keys must not use the "attribute:" prefix: "${name}".`,
      );
    }

    const attribute = attributes.byId.get(name);

    if (attribute === undefined) {
      if (!isMetricName(name)) {
        throw new Error(`Unknown selection "${name}".`);
      }

      metrics.push(name);
    } else {
      if (!toFlags(attribute).isSelectable) {
        throw new Error(
          `The attribute ${name} cannot be selected: its isSelectable flag is off.`,
        );
      }

      fields.push(name);
    }
  }

  return { attributes: fields, columns, metrics };
}

/**
 * Derived group keys for one event and normalized period field.
 */
function readDerivedKeys(event: FixtureEvent, field: string): string[] {
  const isEnd = field.startsWith("end-");
  const prefix = isEnd ? "end-" : "";
  const period = isEnd ? field.slice("end-".length) : field;
  const instant = isEnd ? event.end : event.start;
  const day = readLocalDay(instant, event.timezone);
  const date = new Date(`${day}T00:00:00Z`);

  switch (period) {
    case "century": {
      return [`${prefix}century-${day.slice(0, 2)}00`];
    }
    case "day": {
      return [`${prefix}day-${day}`];
    }
    case "decade": {
      return [`${prefix}decade-${day.slice(0, 3)}0`];
    }
    case "hour": {
      return [`${prefix}hour-${readLocalHour(instant, event.timezone)}`];
    }
    case "month": {
      return [`${prefix}month-${day.slice(0, 7)}`];
    }
    case "week": {
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());

      return [`${prefix}week-${date.toISOString().slice(0, 10)}`];
    }
    case "weekday": {
      return [`${prefix}weekday-${String(date.getUTCDay())}`];
    }
    default: {
      return [`${prefix}year-${day.slice(0, 4)}`];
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
    case "century": {
      return `${day.slice(0, 2)}00`;
    }
    case "day": {
      return day;
    }
    case "decade": {
      return `${day.slice(0, 3)}0`;
    }
    case "hour": {
      return readLocalHour(instant, timezone);
    }
    case "month": {
      return day.slice(0, 7);
    }
    case "week": {
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());

      return date.toISOString().slice(0, 10);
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
 * Shapes one event into `CalendarEventFieldsFragment` according to `selection`.
 */
function shapeEvent(
  event: FixtureEvent,
  attributes: CalendarApiAttributes,
  selection: ParsedSelection,
): NonNullable<
  CalendarEventsResultFieldsFragment["eventPage"]
>["nodes"][number] {
  const minutes = Math.round(
    (new Date(event.end).getTime() - new Date(event.start).getTime()) / 60_000,
  );
  const isStartOpen = event.isStartOpen === true;
  const isOpen = isStartOpen || event.isEndOpen === true;

  return {
    attributes: event.attributeIds
      .flatMap((id) => {
        const attribute = attributes.byId.get(id);
        const field = attributes.byId.get(attribute?.parentId ?? "");

        if (
          attribute === undefined ||
          field === undefined ||
          (attribute.hiddenFrom ?? []).includes("select") ||
          (selection.attributes.length > 0 &&
            !selection.attributes.includes(field.id))
        ) {
          return [];
        }

        return [
          {
            depth: 1,
            id,
            name: attribute.name,
            names: [field.name, attribute.name],
            // A path joins slugs, a key words.
            path: `${field.id}_${id.slice(field.id.length + 1)}`,
          },
        ];
      })
      .toSorted((left, right) => left.path.localeCompare(right.path)),
    durationMinutes:
      !isOpen &&
      (selection.columns.length === 0 || selection.columns.includes("duration"))
        ? minutes
        : null,
    end: event.isEndOpen === true ? null : event.end,
    id: event.id,
    name:
      selection.columns.length === 0 || selection.columns.includes("name")
        ? event.name
        : null,
    note: event.note,
    start: isStartOpen ? null : event.start,
    startLocalDay: isStartOpen
      ? null
      : readLocalDay(event.start, event.timezone),
    startLocalHour: isStartOpen
      ? null
      : Number(readLocalHour(event.start, event.timezone)),
    timezone: event.timezone,
  };
}

/**
 * Sorts group buckets by `SortingFacetInput[]`.
 */
function sortGroupBuckets(
  buckets: readonly GroupBucket[],
  sorting: readonly SortingFacetInput[],
  attributes: CalendarApiAttributes,
): GroupBucket[] {
  if (sorting.length === 0) {
    return [...buckets];
  }

  return buckets.toSorted((left, right) => {
    for (const { field, order } of sorting) {
      const sign = order === "DESCENDING" ? -1 : 1;

      if (field === "group" || attributes.byId.has(field)) {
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
        const result = compareGroupMetric(left, right, field, sign, attributes);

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
function toGroupingMatrix(value: MockCall["grouping"]): string[][] {
  if (value === undefined) {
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
 * Validates every item in a `filtering` attributes up front before iterating events.
 */
function validateFiltering(
  items: readonly MockRule[],
  attributes: CalendarApiAttributes,
): void {
  for (const item of items) {
    validateFilterItem(item, attributes);
  }
}

/**
 * Validates one `MockRule` rule or nested group against attribute flags and prefixes.
 */
function validateFilterItem(
  item: MockRule,
  attributes: CalendarApiAttributes,
): void {
  if (item.combinator !== undefined) {
    validateFiltering(item.items ?? [], attributes);

    return;
  }

  const field = item.field ?? "";

  if (field.startsWith("attribute:")) {
    throw new Error(
      `Attribute keys must not use the "attribute:" prefix: "${field}".`,
    );
  }

  const operator = item.operator ?? "IS_ANY_OF";
  const values = item.values ?? [];
  const isCalendarField = CALENDAR_FIELD_IDS.has(field);
  const isPeriodField = TIME_PERIOD_IDS.has(field);
  const isAttributeOperator = DISCRETE_FILTER_OPERATORS.has(operator);

  if (!isCalendarField && isAttributeOperator) {
    for (const value of values) {
      if (value.startsWith("attribute:")) {
        throw new Error(
          `Attribute keys must not use the "attribute:" prefix: "${value}".`,
        );
      }
    }
  }

  if (
    field.length > 0 &&
    !isCalendarField &&
    !isPeriodField &&
    // The data always holds this field, which the Signs view names and the fixtures draw nothing of.
    field !== "temporality" &&
    field !== ROOT_SLUG &&
    !attributes.byId.has(field)
  ) {
    throw new Error(`Unknown attribute "${field}".`);
  }
}

/**
 * Validates every facet in `grouping` against prefixes, existence, and `isGroupable`.
 */
function validateGrouping(
  grouping: readonly (readonly string[])[],
  attributes: CalendarApiAttributes,
): void {
  for (const facet of grouping) {
    if (facet.length === 0) {
      throw new Error(
        "A grouping facet must contain at least one attribute or time key.",
      );
    }

    for (const entry of facet) {
      if (entry.startsWith("attribute:")) {
        throw new Error(
          `Attribute keys must not use the "attribute:" prefix: "${entry}".`,
        );
      }

      if (TIME_PERIOD_IDS.has(entry) || isTimeKey(entry)) {
        continue;
      }

      const attribute = attributes.byId.get(entry);

      // The stored taxonomy holds every attribute a preset view names.
      if (attribute === undefined && VIEW_GROUP_KEYS.has(entry)) continue;

      if (attribute === undefined) {
        throw new Error(`Unknown grouping entry "${entry}".`);
      }

      // A value is kept by its field's facet, which its flag decides.
      const field = attributes.byId.get(attribute.parentId ?? entry);

      if (!toFlags(field ?? attribute).isGroupable) {
        throw new Error(
          `The attribute ${entry} cannot be grouped by: its isGroupable flag is off.`,
        );
      }
    }
  }
}

/**
 * Validates every sort facet's field against prefixes, existence, and `isSortable`.
 */
function validateSorting(
  sorting: readonly SortingFacetInput[],
  attributes: CalendarApiAttributes,
): void {
  for (const { field } of sorting) {
    if (RESERVED_SORT_FIELDS.has(field)) {
      continue;
    }

    if (field.startsWith("attribute:")) {
      throw new Error(
        `Attribute keys must not use the "attribute:" prefix: "${field}".`,
      );
    }

    const attribute = attributes.byId.get(field);

    if (attribute === undefined) {
      if (!isMetricName(field)) {
        throw new Error(`Unknown attribute "${field}".`);
      }
    } else if (!toFlags(attribute).isSortable) {
      throw new Error(
        `The attribute ${field} cannot be sorted by: its isSortable flag is off.`,
      );
    }
  }
}
