import { z } from "zod";

import { capOpenGroups } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-groups.utilities";
import { parseCalendarSymbols } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.utilities";
import {
  parseAllDayMode,
  toAllDaySearch,
} from "../../../../../../../../../layouts/components/layout-calendar/components/calendar-all-day/calendar-all-day.utilities";
import { BASE_COLUMNS } from "../../../../../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { SKYFIELD_KEYS } from "../../../../../../../../hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters.constants";
import {
  parseMetrics,
  toMetricSlug,
} from "../../../../../../../../metric-slugs.utilities";
import { FILTER_OPERATORS } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  MAXIMUM_GROUP_DEPTH,
  MAXIMUM_GROUP_LEVELS,
} from "../../../../../../../group-strip/hooks/use-group-query/event-groups.constants";
import { FOLDABLE_STRIPS } from "../../../../../../../query-strip/query-strip.constants";
import {
  parseLayoutName,
  parseTimelineScale,
  toLowerText,
} from "../../layout-names.utilities";

import type { SortDirection } from "../../../../../../../../../../graphql/generated/operations";
import type {
  EventFilterNode,
  EventFilterQuery,
  LooseEventFilterGroup,
} from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { FoldableStrip } from "../../../../../../../query-strip/query-strip.types";
import type {
  QuerySortKey,
  QuerySortLevel,
} from "../../../../../../../sort-strip/sort-strip.types";

// 🔐 Private Constants

const calendarDateSchema = z.iso.date();

const BASE_COLUMN_IDS: ReadonlySet<string> = new Set(
  BASE_COLUMNS.map((column) => column.id),
);

// A depth out of range is forgotten rather than the level dropped: the
// level's depth is brought within its root's tree once the tree is read.
const groupDepthSchema = z.number().int().min(1).max(MAXIMUM_GROUP_DEPTH);

const filterValueSchema = z.union([
  z.array(z.union([z.null(), z.number(), z.string()])),
  z.null(),
  z.number(),
  z.string(),
]);

const filterRuleSchema = z.object({
  id: z.string(),
  negated: z.boolean().optional(),
  // An old link may spell an operator the API takes in capitals.
  operator: z.string().transform((operator) => {
    const lower = operator.toLowerCase();

    return Object.hasOwn(FILTER_OPERATORS, lower) ? lower : operator;
  }),
  path: z.array(z.string()),
  type: z.literal("rule"),
  value: filterValueSchema.optional(),
});

const filterGroupSchema = z.object({
  combinator: z.preprocess(toLowerText, z.enum(["and", "or"])),
  id: z.string(),
  get rules() {
    return z.array(z.union([filterRuleSchema, filterGroupSchema]));
  },
  type: z.literal("group"),
});

const groupLevelSchema = z.object({
  depth: z
    .unknown()
    .transform((depth) => groupDepthSchema.safeParse(depth).data)
    .optional(),
  field: z.string().min(1),
  // The tag whose children the level groups by; anything but an id is
  // forgotten, which groups by the root's own.
  parent: z
    .unknown()
    .transform((parent) => z.string().min(1).safeParse(parent).data)
    .optional(),
  // Anything but a list of ids is forgotten, like a depth out of range.
  tags: z
    .unknown()
    .transform((tags) => z.array(z.string()).safeParse(tags).data)
    .optional(),
});

const groupSortSchema = z.object({
  // Capitals, as the API spells them, are read as the link's lowercase.
  direction: z.preprocess(toLowerText, z.enum(["asc", "desc"])),
  // A saved link's `first` is read as `start`: the API's sort keys have no `first`.
  key: z
    .preprocess(
      toLowerText,
      z.enum([
        "count",
        "duration",
        "end",
        "first",
        "metric",
        "name",
        "order",
        "start",
        "tag",
      ]),
    )
    .transform((key) => (key === "first" ? "start" : key)),
  // The metric a `metric` sort orders by, an old name read as its slug; anything but a slug is forgotten.
  metric: z
    .unknown()
    .transform((metric) => toMetricSlug(metric))
    .optional(),
  // The tag a `tag` sort ranks by; anything but an id is forgotten.
  tag: z
    .unknown()
    .transform((tag) => z.string().min(1).safeParse(tag).data)
    .optional(),
});

/** A sort level as the link holds it. */
export type UrlSort = z.infer<typeof groupSortSchema>;

/** The API's sort direction for each the link holds. */
const SORT_DIRECTIONS_FROM_URL: Readonly<
  Record<UrlSort["direction"], SortDirection>
> = { asc: "ASC", desc: "DESC" };

/** The link's sort direction for each the API holds. */
const SORT_DIRECTIONS_TO_URL: Readonly<
  Record<SortDirection, UrlSort["direction"]>
> = { ASC: "asc", DESC: "desc" };

/** The API's sort key for each the link holds. */
const SORT_KEYS_FROM_URL: Readonly<Record<UrlSort["key"], QuerySortKey>> = {
  count: "COUNT",
  duration: "DURATION",
  end: "END",
  metric: "METRIC",
  name: "NAME",
  order: "ORDER",
  start: "START",
  tag: "TAG",
};

/** The link's sort key for each the API holds. */
const SORT_KEYS_TO_URL: Readonly<Record<QuerySortKey, UrlSort["key"]>> = {
  COUNT: "count",
  DURATION: "duration",
  END: "end",
  METRIC: "metric",
  NAME: "name",
  ORDER: "order",
  START: "start",
  TAG: "tag",
};

const skySearchValueSchema = z.union([z.boolean(), z.number(), z.string()]);

/**
 * A key read with a parser: what does not parse is forgotten, so a stale link still opens.
 */
function forgiving<Output>(
  parse: (value: unknown) => Output | undefined,
): z.ZodOptional<z.ZodPipe<z.ZodUnknown, z.ZodTransform<Output | undefined>>> {
  return z
    .unknown()
    .transform((value) => parse(value))
    .optional();
}

/**
 * A key holding one item or a list of them, read as a list; none when it holds none.
 */
function listOf<Item>(
  item: z.ZodType<Item>,
): ReturnType<typeof forgiving<Item[]>> {
  return forgiving((value) => {
    const list = z
      .array(item)
      .safeParse(Array.isArray(value) ? value : [value]);

    return list.data === undefined || list.data.length === 0
      ? undefined
      : list.data;
  });
}

// A whole number of at least one, a number or its text.
const positiveInteger = forgiving((value) => {
  const number = typeof value === "string" ? Number(value) : value;

  return typeof number === "number" && Number.isInteger(number) && number >= 1
    ? number
    : undefined;
});

const layoutShape = {
  layout: forgiving(parseLayoutName),
  "layout.ad": forgiving((value) =>
    toAllDaySearch(parseAllDayMode(value) ?? "grouped"),
  ),
  "layout.colors": forgiving((value) =>
    value === false || value === "false" ? false : undefined,
  ),
  "layout.compare": forgiving((value) =>
    value === true || value === "true" ? true : undefined,
  ),
  "layout.date": forgiving((value) => calendarDateSchema.safeParse(value).data),
  "layout.end": forgiving((value) => calendarDateSchema.safeParse(value).data),
  "layout.scale": forgiving(parseTimelineScale),
  "layout.symbols": forgiving(parseCalendarSymbols),
};

const queryShape = {
  filter: forgiving((value) => {
    const filter = filterGroupSchema.safeParse(value).data;

    return filter === undefined ? undefined : normalizeEventFilter(filter);
  }),
  fold: forgiving((value) => toFoldSearch(parseFoldedStrips(value))),
  // Unparsable levels are dropped, and a grouping holds at most the levels it nests.
  group: forgiving((value) => {
    const levels = z
      .array(z.unknown())
      .safeParse(value)
      .data?.flatMap((level) => groupLevelSchema.safeParse(level).data ?? [])
      .slice(0, MAXIMUM_GROUP_LEVELS);

    return levels === undefined || levels.length === 0 ? undefined : levels;
  }),
  limit: positiveInteger,
  // The ids of the groups open in the table, timeline and totals; a group's parent is open too.
  open: forgiving((value) => {
    const ids = z
      .array(z.string().min(1))
      .safeParse(Array.isArray(value) ? value : [value]).data;

    // A link naming more is cut to the most the table keeps, not refused.
    return ids === undefined || ids.length === 0
      ? undefined
      : capOpenGroups(ids);
  }),
  page: positiveInteger,
  // A base column spelled in capitals is read as its id; a tag's id is kept as written.
  "select.columns": listOf(
    z
      .string()
      .min(1)
      .transform((column) => {
        const lower = column.toLowerCase();

        return BASE_COLUMN_IDS.has(lower) ? lower : column;
      }),
  ),
  "select.metrics": forgiving(parseMetrics),
  sort: listOf(groupSortSchema),
};

const skyShape = Object.fromEntries(
  SKYFIELD_KEYS.map((key) => [
    key,
    forgiving((value) => skySearchValueSchema.safeParse(value).data),
  ]),
);

// 🔑 Public Constants

/**
 * The layout's keys alone.
 */
export const layoutSearchSchema = z.object(layoutShape);

/**
 * The three search keys a view link sets.
 */
export const viewSearchSchema = z.object({
  filter: queryShape.filter,
  group: queryShape.group,
  sort: queryShape.sort,
});

/** The filter, grouping and sort parameters a view link sets. */
export type ViewSearch = z.infer<typeof viewSearchSchema>;

/**
 * The calendar's own keys, without the backdrop's.
 */
export const pageSearchSchema = z.object({ ...layoutShape, ...queryShape });

/**
 * Every search key, old `sky` spellings included.
 */
export const calendarSearchSchema = z.preprocess(
  (search) => withOldSkyKeys(search),
  z.object({ ...layoutShape, ...queryShape, ...skyShape }),
);

// 🌎 Public Functions

/**
 * Rebuilds a filter tree with keys in one fixed order and no unset `negated`,
 * so equal trees write equal JSON.
 */
export function normalizeEventFilter(
  group: LooseEventFilterGroup,
): EventFilterQuery {
  const rules: EventFilterNode[] = [];

  for (const node of group.rules) {
    rules.push(
      node.type === "group"
        ? normalizeEventFilter(node)
        : {
            id: node.id,
            ...(node.negated === undefined ? {} : { negated: node.negated }),
            operator: node.operator,
            path: [...node.path],
            type: "rule",
            value: node.value,
          },
    );
  }

  return { combinator: group.combinator, id: group.id, rules, type: "group" };
}

/**
 * The strips a link lists as folded in one comma-separated value, in the strips' order; unknown names, and any other value, give none.
 */
export function parseFoldedStrips(value: unknown): FoldableStrip[] {
  const names = new Set(
    (typeof value === "string" ? value.split(",") : []).map((name) =>
      name.trim(),
    ),
  );

  return FOLDABLE_STRIPS.filter((strip) => names.has(strip));
}

/**
 * The link's value for the folded strips; none when none are folded.
 */
export function toFoldSearch(
  strips: readonly FoldableStrip[],
): string | undefined {
  return strips.length === 0 ? undefined : strips.join(",");
}

/**
 * The sort levels a link's sorts name, as the API's input, in order.
 */
export function toSortLevels(
  sorts: readonly UrlSort[] | undefined,
): QuerySortLevel[] {
  const levels: QuerySortLevel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const sort of sorts ?? []) {
    levels.push({
      sortDirection: SORT_DIRECTIONS_FROM_URL[sort.direction],
      sortKey: SORT_KEYS_FROM_URL[sort.key],
      ...(sort.metric === undefined ? {} : { metric: sort.metric }),
      ...(sort.tag === undefined ? {} : { tag: sort.tag }),
    });
  }

  return levels;
}

// 🔏 Private Functions

/**
 * The link's sorts for sort levels; a missing direction is ascending.
 */
export function toUrlSorts(
  levels: readonly QuerySortLevel[] | undefined,
): undefined | UrlSort[] {
  if (levels === undefined) {
    return undefined;
  }

  const sorts: UrlSort[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const level of levels) {
    sorts.push(toUrlSort(level));
  }

  return sorts;
}

/**
 * The link's sort for a level.
 */
function toUrlSort(level: QuerySortLevel): UrlSort {
  return {
    direction: SORT_DIRECTIONS_TO_URL[level.sortDirection ?? "ASC"],
    key: SORT_KEYS_TO_URL[level.sortKey],
    ...(typeof level.metric === "string" ? { metric: level.metric } : {}),
    ...(typeof level.tag === "string" ? { tag: level.tag } : {}),
  };
}

/**
 * The search with each old `sky` key's value under its `skyfield` key, unless that already holds one.
 */
function withOldSkyKeys(search: unknown): unknown {
  if (typeof search !== "object" || search === null) {
    return search;
  }

  const old: Record<string, unknown> = { ...search };
  const next = { ...old };

  for (const key of SKYFIELD_KEYS) {
    const fallback = old[key.replace(/^skyfield/u, "sky")];

    if (
      fallback !== undefined &&
      !skySearchValueSchema.safeParse(old[key]).success
    ) {
      next[key] = fallback;
    }
  }

  return next;
}
