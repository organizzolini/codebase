import {
  COUNT_PAGE_SIZE,
  PERIOD_READ_LEVELS,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { DATE_FIELD } from "../../../../../../../../../query-bar/query-string.constants";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";
import { listClauses } from "../../calendar-events-api.utilities";

import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarGroupRead,
  CountSlot,
  GroupedCallQuery,
  GroupExtras,
  GroupNodeRead,
  PeriodCount,
  PeriodWindow,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";
import type { QueryFilterNode } from "@codebase/presentation";

// 🌎 Public Functions

/** Adds to `into` a level's count reads: through each span a bar draws, then by start and end day or month when asked. */
export function appendCountCalls(
  { query }: CalendarEventsCall,
  extras: GroupExtras | undefined,
  into: CalendarEventsCall[],
): void {
  const { periods, spans = [] } = { ...extras };
  const read = toCountRead(query);

  if (read === null) return;

  // Listed here, not beneath, to keep the call stack within its limit.
  const clauses = listClauses(read.filtering?.root);

  for (const span of spans) into.push(toSpanCountCall(read, clauses, span));

  if (periods) into.push(...toPeriodCountCalls(read, periods.by));
}

/** Sets each group's events through every span, leaving 0 where a span's read lacks it. */
export function applySpanCounts(
  slots: readonly CountSlot[],
  groups: readonly (readonly CalendarGroupRead[])[],
): void {
  for (const { spans } of slots) {
    for (const [span, pages] of spans.reads.entries()) {
      for (const at of pages) {
        for (const { key, values } of groups[at] ?? []) {
          spans.byKey.get(key)?.splice(span, 1, Number(values[0]?.value));
        }
      }
    }
  }
}

/**
 * A group's events running in each period of the window, from the counts
 * starting and ending in each.
 */
export function countPeriods(
  {
    ends,
    starts,
  }: Readonly<Record<"ends" | "starts", ReadonlyMap<string, number>>>,
  { by, first, last }: PeriodWindow,
): PeriodCount[] {
  const counts: PeriodCount[] = [];
  let running = 0;

  // Begun before the window, or never begun.
  for (const [period, count] of starts) {
    if (period < first) running += count;
  }

  // Stepped here: a helper would pass the depth limit of the page's load.
  const at = new Date(first);

  for (let period = first; period <= last;) {
    running += starts.get(period) ?? 0;

    if (running > 0) counts.push({ count: running, period });

    // An event still runs in the period it ends in.
    running -= ends.get(period) ?? 0;

    if (by === "month") at.setUTCMonth(at.getUTCMonth() + 1);
    else at.setUTCDate(at.getUTCDate() + 1);

    period = at.toISOString().slice(0, first.length);
  }

  return counts;
}

/** Appends to `calls` the later pages of a level's count reads, and says where every page sits. */
export function planCountReads(
  calls: CalendarEventsCall[],
  first: Readonly<{
    answers: readonly CalendarEventsRead[];
    calls: readonly CalendarEventsCall[];
    slots: readonly { countFrom: number; countTo: number; parent: string }[];
  }>,
  parent: string,
): number[][] {
  const reads: number[][] = [];

  for (const slot of first.slots) {
    const from = slot.parent === parent ? slot.countFrom : slot.countTo;

    for (const [offset, call] of first.calls
      .slice(from, slot.countTo)
      .entries()) {
      const at = from + offset;
      const count = first.answers[at]?.groupPage?.page.count ?? 1;
      const pages = [at];

      for (let page = 2; page <= count; page += 1) {
        const pagination = { page, size: COUNT_PAGE_SIZE };

        pages.push(first.answers.length + calls.length);
        calls.push({ ...call, query: { ...call.query, pagination } });
      }

      reads.push(pages);
    }
  }

  return reads;
}

/**
 * The tree a layout reads, by the query that layout builds; none for the skyfield or no grouping.
 */
export function planGroupTree(
  search: CalendarSearch,
  inputs: Readonly<TreeInputs>,
): GroupTreePlan | null {
  const { anchor, chosen, compare, days, filter, grouping, open } = inputs;
  const { scale, sort, table } = inputs;
  // A link that names no layout, and no window to measure, reads as the month.
  const layout = search.layout ?? "calendar-month";

  if (grouping.length === 0 || layout === "skyfield") {
    return null;
  }

  const gridLayout = readGridLayout(layout);

  if (gridLayout !== undefined) {
    return {
      options: { isEveryPage: true, open },
      query: toCalendarInputQuery({
        anchor,
        filter,
        grouping,
        layout: gridLayout,
        sort,
      }),
    };
  }

  if (layout === "timeline") {
    return {
      options: { isEveryPage: true, open },
      query: toTimelineInputQuery({
        anchor,
        filter,
        grouping,
        scale,
        sort,
      }),
    };
  }

  if (layout === "table") {
    return {
      options: { isEveryPage: false, open },
      query: toTableQuery({
        ...table,
        anchor,
        filter,
        grouping,
        sort,
      }),
    };
  }

  // The metric layouts wait for the catalog, which the metrics asked for are named by, not for the numbers.
  if (chosen === null) {
    return null;
  }

  return {
    options: { isEveryPage: false, open },
    query: toMetricInputQuery({
      compare,
      days,
      filter,
      grouping,
      readMetrics: chosen.readMetrics,
      sort,
      zeroIfEmpty: chosen.zeroIfEmpty,
    }),
  };
}

/** Each group's events by the period of one edge, an open edge under "", from the pages of its read. */
export function readPeriodEdges(
  groups: readonly (readonly CalendarGroupRead[])[],
  pages: readonly number[],
): Map<null | string, Map<string, number>> {
  const edges = new Map<null | string, Map<string, number>>();

  for (const at of pages) {
    for (const { key, period, values } of groups[at] ?? []) {
      const found = edges.get(key) ?? new Map<string, number>();

      found.set(period ?? "", Number(values[0]?.value));
      edges.set(key, found);
    }
  }

  return edges;
}

/** Starts each group's day or month counts, when asked: their reads are the level's last. */
export function toPeriodRead(
  nodes: readonly GroupNodeRead[],
  reads: readonly number[][],
  extras: GroupExtras | undefined,
): CountSlot["periods"] {
  const window = extras?.periods;

  if (!window) {
    return null;
  }

  const byKey = new Map<null | string, PeriodCount[]>();
  const [starts = [], ends = []] = reads.slice(
    -PERIOD_READ_LEVELS[window.by].length,
  );

  for (const node of nodes) {
    node.periodCounts = [];
    byKey.set(node.key, node.periodCounts);
  }

  return { byKey, ends, starts, window };
}

/** Starts each group's span counts at 0, one a span, in the order the spans were asked. */
export function toSpanRead(
  nodes: readonly GroupNodeRead[],
  reads: readonly number[][],
  extras: GroupExtras | undefined,
): CountSlot["spans"] {
  const byKey: CountSlot["spans"]["byKey"] = new Map();
  const spans = extras?.spans;

  if (!spans) {
    return { byKey, reads: [] };
  }

  for (const node of nodes) {
    const counts = Array.from<number>({ length: spans.length }).fill(0);

    node.spanCounts = counts;
    byKey.set(node.key, counts);
  }

  return { byKey, reads: reads.slice(0, spans.length) };
}

// 🔏 Private Functions

/** The layout when it is a calendar grid, whose groups are all read one way. */
function readGridLayout(
  layout: LayoutName | undefined,
): GridLayoutName | undefined {
  return layout === "calendar-month" ||
    layout === "calendar-week" ||
    layout === "calendar-day" ||
    layout === "calendar-year"
    ? layout
    : undefined;
}

/** What a level's count reads ask of its call: its groups, in one page; none for a leaf or nothing grouped. */
function toCountRead({
  filtering,
  grouping,
  path,
}: CalendarEventsCall["query"]): GroupedCallQuery | null {
  if (grouping === undefined || grouping.levels.length <= (path?.length ?? 0)) {
    return null;
  }

  return {
    ...(filtering ? { filtering } : {}),
    grouping,
    pagination: { page: 1, size: COUNT_PAGE_SIZE },
    ...(path ? { path } : {}),
  };
}

/** The counts of a level's groups by each event's start day or month, then by its end's. */
function toPeriodCountCalls(
  read: GroupedCallQuery,
  by: PeriodWindow["by"],
): CalendarEventsCall[] {
  const calls: CalendarEventsCall[] = [];

  for (const level of PERIOD_READ_LEVELS[by]) {
    calls.push({
      metrics: ["events"],
      query: {
        ...read,
        grouping: {
          ...read.grouping,
          levels: [...read.grouping.levels, level],
        },
      },
    });
  }

  return calls;
}

/** The count of a level's groups through one span: those holding events that run on both its ends. */
function toSpanCountCall(
  read: CalendarEventsCall["query"],
  clauses: readonly QueryFilterNode[],
  { first, last }: Readonly<{ first: string; last: string }>,
): CalendarEventsCall {
  const through: QueryFilterNode[] = [
    {
      condition: {
        field: DATE_FIELD,
        operator: "BETWEEN",
        values: [first, first],
      },
    },
    {
      condition: {
        field: DATE_FIELD,
        operator: "BETWEEN",
        values: [last, last],
      },
    },
  ];

  return {
    metrics: ["events"],
    query: {
      ...read,
      filtering: {
        root: { and: [...clauses, ...through] },
      },
    },
  };
}
