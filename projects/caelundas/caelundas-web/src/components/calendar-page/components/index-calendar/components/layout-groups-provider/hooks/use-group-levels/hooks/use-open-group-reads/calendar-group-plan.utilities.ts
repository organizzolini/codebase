import {
  COUNT_PAGE_SIZE,
  DAY_MILLISECONDS,
  DAY_READ_LEVELS,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { DATE_FIELD } from "../../../../../../../../../query-bar/query-string.constants";
import {
  toCalendarInputQuery,
  toMetricInputQuery,
  toTableQuery,
  toTimelineInputQuery,
} from "../../../use-layout-group-expansion/hooks/use-layout-sync/calendar-group-queries.utilities";

import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarGroupRead,
  CountSlot,
  DayEdge,
  DayWindow,
  GroupExtras,
  GroupNodeRead,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/** Adds to `into` a level's count reads: through each span, then by start and end day. */
export function appendCountCalls(
  { filtering, grouping }: CalendarEventsCall,
  extras: GroupExtras | undefined,
  into: CalendarEventsCall[],
): void {
  const { days, spans = [] } = { ...extras };

  if (!Array.isArray(grouping) || grouping.length === 0) {
    return;
  }

  const rules = [filtering ?? []].flat();
  const pagination = { page: 1, size: COUNT_PAGE_SIZE };
  const selection = ["events"];

  for (const { first, last } of spans) {
    const field = DATE_FIELD;

    into.push({
      filtering: [
        ...rules,
        { field, operator: "BETWEEN", values: [first, first] },
        { field, operator: "BETWEEN", values: [last, last] },
      ],
      grouping,
      pagination,
      selection,
    });
  }

  if (days) {
    for (const level of DAY_READ_LEVELS) {
      into.push({
        filtering: rules,
        grouping: [...grouping, [level]],
        pagination,
        selection,
      });
    }
  }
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

/** The events running each day of the window, from how that count changes. */
export function countDays(
  changes: ReadonlyMap<string, number>,
  { first, last }: DayWindow,
): { count: number; day: string }[] {
  const counts: { count: number; day: string }[] = [];
  const end = Date.parse(last);
  let running = 0;

  for (let at = Date.parse(first); at <= end; at += DAY_MILLISECONDS) {
    const day = new Date(at).toISOString().slice(0, 10);

    running += changes.get(day) ?? 0;

    if (running > 0) counts.push({ count: running, day });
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

    for (let at = from; at < slot.countTo; at += 1) {
      const count = first.answers[at]?.groupPage?.page.count ?? 1;
      const pages = [at];

      for (let page = 2; page <= count; page += 1) {
        const pagination = { page, size: COUNT_PAGE_SIZE };

        pages.push(first.answers.length + calls.length);
        calls.push({ ...first.calls[at], pagination });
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

/** Each group's days at one edge, from the pages of its read. */
export function readDayEdges(
  groups: readonly (readonly CalendarGroupRead[])[],
  pages: readonly number[],
): Map<null | string, DayEdge[]> {
  const edges = new Map<null | string, DayEdge[]>();

  for (const at of pages) {
    for (const { day = null, key, values } of groups[at] ?? []) {
      const found = edges.get(key) ?? [];

      found.push({ count: Number(values[0]?.value), day });
      edges.set(key, found);
    }
  }

  return edges;
}

/**
 * How the running count changes from `first`: up on a start day, down after
 * an end. Open edges never change.
 */
export function toDayChanges(
  { ends, starts }: Readonly<Record<"ends" | "starts", readonly DayEdge[]>>,
  first: string,
): Map<string, number> {
  const changes = new Map<string, number>();

  for (const { count, day } of starts) {
    const at = day === null || day < first ? first : day;

    changes.set(at, (changes.get(at) ?? 0) + count);
  }

  for (const { count, day } of ends) {
    if (day === null) continue;

    const after = Math.max(
      Date.parse(day) + DAY_MILLISECONDS,
      Date.parse(first),
    );
    const at = new Date(after).toISOString().slice(0, 10);

    changes.set(at, (changes.get(at) ?? 0) - count);
  }

  return changes;
}

/** Starts each group's day counts, when days are counted: their reads are the level's last. */
export function toDayRead(
  nodes: readonly GroupNodeRead[],
  reads: readonly number[][],
  extras: GroupExtras | undefined,
): CountSlot["days"] {
  const window = extras?.days;

  if (!window) {
    return null;
  }

  const byKey = new Map<null | string, { count: number; day: string }[]>();
  const [starts = [], ends = []] = reads.slice(-DAY_READ_LEVELS.length);

  for (const node of nodes) {
    node.dayCounts = [];
    byKey.set(node.key, node.dayCounts);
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
    layout === "calendar-day"
    ? layout
    : undefined;
}
