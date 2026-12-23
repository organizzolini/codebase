import { COUNT_PAGE_SIZE } from "../../../../../../../../../calendar-frame/events-api.constants";
import { DERIVED_FIELD_IDS } from "../../../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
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
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { TreeInputs } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.types";
import type { CalendarSearch } from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  GridLayoutName,
  LayoutName,
} from "../../../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { GroupTreePlan } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/** Adds to `into` a level's count reads: through each span a bar draws, then by day when asked. */
export function appendCountCalls(
  { filtering, grouping }: CalendarEventsCall,
  { days, spans = [] }: GroupExtras = {},
  into: CalendarEventsCall[],
): void {
  if (!Array.isArray(grouping) || grouping.length === 0) {
    return;
  }

  const rules = [filtering ?? []].flat();
  const pagination = { page: 1, size: COUNT_PAGE_SIZE };
  const selection = ["events"];

  for (const { first, last } of spans) {
    const field = DERIVED_FIELD_IDS.date;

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

  if (days === true) {
    into.push({
      filtering: rules,
      grouping: [...grouping, ["during_day"]],
      pagination,
      selection,
    });
  }
}

/** Gives each group its events on every day, from the pages of its level's day read. */
export function applyDayCounts(
  slots: readonly CountSlot[],
  groups: readonly (readonly CalendarGroupRead[])[],
): void {
  for (const { days } of slots) {
    for (const at of days.pages) {
      for (const { day, key, values } of groups[at] ?? []) {
        const count = Number(values[0]?.value);

        days.byKey.get(key)?.push({ count, day: String(day) });
      }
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
  const {
    anchor,
    chosen,
    compare,
    days,
    filter,
    groupableParents,
    grouping,
    open,
    previews,
  } = inputs;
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
        groupableParents,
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
        groupableParents,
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
        groupableParents,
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
      groupableParents,
      grouping,
      previews,
      readMetrics: chosen.readMetrics,
      sort,
      zeroIfEmpty: chosen.zeroIfEmpty,
    }),
  };
}

/** Starts each group's day counts, when days are counted: their read is the level's last. */
export function toDayRead(
  nodes: readonly GroupNodeRead[],
  reads: readonly number[][],
  extras: GroupExtras | undefined,
): CountSlot["days"] {
  const byKey: CountSlot["days"]["byKey"] = new Map();

  if (extras?.days !== true) {
    return { byKey, pages: [] };
  }

  for (const node of nodes) {
    node.dayCounts = [];
    byKey.set(node.key, node.dayCounts);
  }

  return { byKey, pages: reads.at(-1) ?? [] };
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
