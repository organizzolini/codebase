import {
  OTHER_PATH_KEY,
  PERIOD_READ_FACETS,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { toSpanningFilter } from "../../../../../../../../../layouts/components/layout-calendar/hooks/use-layout-calendar/calendar-events.utilities";
import { listClauses } from "../../calendar-events-api.utilities";

import type {
  CalendarEventsCall,
  CalendarGroupRead,
  EventSpan,
  GroupExtras,
  GroupNodeRead,
  OpenGroupStep,
  PeriodCount,
  PeriodWindow,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Gives each group its counts by day or month, from the first read's rows, and through each span, from the last's. */
export function applyCounts(
  nodes: readonly GroupNodeRead[],
  reads: readonly (readonly CalendarGroupRead[])[],
  extras: GroupExtras | undefined,
): void {
  const { periods, spans } = extras ?? {};
  const byPeriod = indexRows(reads[0]);
  const byDay = indexRows(reads.at(-1));
  const windows = periods ? listPeriods(periods) : [];

  for (const node of nodes) {
    if (periods) {
      const counts = countSpans(byPeriod.get(node.key) ?? [], windows);

      node.periodCounts = toPeriodCounts(windows, counts);
    }

    if (spans) {
      node.spanCounts = countSpans(byDay.get(node.key) ?? [], spans);
    }
  }
}

/** A group's events running through both ends of each span, from the periods they start and end in. */
export function countSpans(
  rows: readonly CalendarGroupRead[],
  spans: readonly EventSpan[],
): number[] {
  const counts: number[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { first, last } of spans) {
    let count = 0;

    for (const { periods, values } of rows) {
      if (
        periods &&
        periods.start <= first &&
        (periods.end === null || periods.end >= last)
      ) {
        count += Number(values[0]?.value);
      }
    }

    counts.push(count);
  }

  return counts;
}

/** Parses a client group id (`/0:a/1:b` or `/0:`) into its ancestor key steps. */
export function parseGroupPath(parentId: string): OpenGroupStep[] {
  const steps: OpenGroupStep[] = [];

  for (const match of parentId.matchAll(/\/\d+:([^/]*)/gu)) {
    const rawKey = match[1] ?? "";

    steps.push({ key: rawKey === "" ? null : rawKey });
  }

  return steps;
}

/** The reads a facet's groups are counted from: one by day gives the spans too, else they take one of their own. */
export function toCountCalls(
  { query }: CalendarEventsCall,
  extras: GroupExtras | undefined,
): CalendarEventsCall[] {
  const { periods, spans } = extras ?? {};
  const calls: CalendarEventsCall[] = [];

  if (periods) calls.push(toCountCall(query, periods.by));

  if (spans && periods?.by !== "day") {
    const running = toSpanningFilter(listNarrowest(spans));
    const root = { and: [...listClauses(query.filtering?.root), running] };

    calls.push(toCountCall({ ...query, filtering: { root } }, "day"));
  }

  return calls;
}

/** The API's path of the opened headings: each facet and its key, `other` for those in none. */
export function toPathSlugs(
  facets: readonly string[],
  steps: readonly OpenGroupStep[],
): string[] {
  const path: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [at, { key }] of steps.entries()) {
    path.push(`${facets[at] ?? ""}/${key ?? OTHER_PATH_KEY}`);
  }

  return path;
}

// 🔏 Private Functions

/** Each group's rows of a count read, by its key. */
function indexRows(
  rows: readonly CalendarGroupRead[] = [],
): Map<null | string, CalendarGroupRead[]> {
  const byKey = new Map<null | string, CalendarGroupRead[]>();

  for (const row of rows) {
    const kept = byKey.get(row.key);

    if (kept) kept.push(row);
    else byKey.set(row.key, [row]);
  }

  return byKey;
}

/** The ends of the spans that hold no other: an event running through a wider one runs through these. */
function listNarrowest(spans: readonly EventSpan[]): [string, string][] {
  const narrowest: [string, string][] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const { first, last } of spans) {
    let held = 0;

    // Each holds itself.
    for (const other of spans) {
      if (other.first >= first && other.last <= last) held += 1;
    }

    if (held === 1) narrowest.push([first, last]);
  }

  return narrowest;
}

/** Each day or month of a window, as a span of its own. */
function listPeriods({ by, first, last }: PeriodWindow): EventSpan[] {
  const periods: EventSpan[] = [];
  const at = new Date(first);

  for (let period = first; period <= last;) {
    periods.push({ first: period, last: period });

    if (by === "month") at.setUTCMonth(at.getUTCMonth() + 1);
    else at.setUTCDate(at.getUTCDate() + 1);

    period = at.toISOString().slice(0, first.length);
  }

  return periods;
}

/** The read counting a facet's groups by the periods their events start and end in. */
function toCountCall(
  {
    selecting: _selecting,
    sorting: _sorting,
    ...query
  }: CalendarEventsCall["query"],
  by: PeriodWindow["by"],
): CalendarEventsCall {
  const facets = [...(query.grouping?.facets ?? []), ...PERIOD_READ_FACETS[by]];

  return { metrics: ["events"], query: { ...query, grouping: { facets } } };
}

/** The periods a group ran in, by each one's count. */
function toPeriodCounts(
  periods: readonly EventSpan[],
  counts: readonly number[],
): PeriodCount[] {
  const running: PeriodCount[] = [];

  for (const [at, { first: period }] of periods.entries()) {
    const count = counts[at] ?? 0;

    if (count > 0) running.push({ count, period });
  }

  return running;
}
