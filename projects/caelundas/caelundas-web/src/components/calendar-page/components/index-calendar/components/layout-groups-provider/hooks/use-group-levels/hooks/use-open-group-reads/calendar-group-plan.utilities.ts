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

import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarGroupRead,
  CountSlot,
  GroupExtras,
  GroupNodeRead,
  PeriodCount,
  PeriodEdge,
  PeriodWindow,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/** Adds to `into` a level's count reads: through each span a bar draws, then by start and end day or month when asked. */
export function appendCountCalls(
  { filtering, grouping }: CalendarEventsCall,
  { periods, spans = [] }: GroupExtras = {},
  into: CalendarEventsCall[],
): void {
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

  for (const level of periods ? PERIOD_READ_LEVELS[periods.by] : []) {
    into.push({
      filtering: rules,
      grouping: [...grouping, [level]],
      pagination,
      selection,
    });
  }
}

/** Gives each group its events in every day or month, from those starting and ending in each. */
export function applyPeriodCounts(
  slots: readonly CountSlot[],
  groups: readonly (readonly CalendarGroupRead[])[],
): void {
  for (const { periods } of slots) {
    if (periods === null) continue;

    const starts = readPeriodEdges(groups, periods.starts);
    const ends = readPeriodEdges(groups, periods.ends);

    for (const [key, counts] of periods.byKey) {
      const changes = toPeriodChanges(
        { ends: ends.get(key) ?? [], starts: starts.get(key) ?? [] },
        periods.window.first,
      );

      counts.push(...countPeriods(changes, periods.window));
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

/** The events running in each period of the window, from how that count changes. */
export function countPeriods(
  changes: ReadonlyMap<string, number>,
  { first, last }: PeriodWindow,
): PeriodCount[] {
  const counts: PeriodCount[] = [];
  let running = 0;

  for (let period = first; period <= last; period = toNextPeriod(period)) {
    running += changes.get(period) ?? 0;

    if (running > 0) counts.push({ count: running, period });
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

/** Each group's periods at one edge, from the pages of its read. */
export function readPeriodEdges(
  groups: readonly (readonly CalendarGroupRead[])[],
  pages: readonly number[],
): Map<null | string, PeriodEdge[]> {
  const edges = new Map<null | string, PeriodEdge[]>();

  for (const at of pages) {
    for (const { key, period = null, values } of groups[at] ?? []) {
      const found = edges.get(key) ?? [];

      found.push({ count: Number(values[0]?.value), period });
      edges.set(key, found);
    }
  }

  return edges;
}

/**
 * How the running count changes from `first`: up in a start's period, down in
 * the one after an end's. Open edges never change.
 */
export function toPeriodChanges(
  { ends, starts }: Readonly<Record<"ends" | "starts", readonly PeriodEdge[]>>,
  first: string,
): Map<string, number> {
  const changes = new Map<string, number>();

  for (const { count, period } of starts) {
    const at = period === null || period < first ? first : period;

    changes.set(at, (changes.get(at) ?? 0) + count);
  }

  for (const { count, period } of ends) {
    if (period === null) continue;

    const at = period < first ? first : toNextPeriod(period);

    changes.set(at, (changes.get(at) ?? 0) - count);
  }

  return changes;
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

/** The day after a day, or the month after a month, in the same form. */
function toNextPeriod(period: string): string {
  const at = new Date(period);

  if (period.length === "2026-01".length) {
    at.setUTCMonth(at.getUTCMonth() + 1);
  } else {
    at.setUTCDate(at.getUTCDate() + 1);
  }

  return at.toISOString().slice(0, period.length);
}
