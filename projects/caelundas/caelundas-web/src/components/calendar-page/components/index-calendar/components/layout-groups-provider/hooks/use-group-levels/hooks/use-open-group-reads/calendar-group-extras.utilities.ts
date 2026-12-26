import { OTHER_PATH_KEY } from "../../../../../../../../../calendar-frame/events-api.constants";

import {
  applySpanCounts,
  countPeriods,
  planCountReads,
  readPeriodEdges,
  toPeriodRead,
  toSpanRead,
} from "./calendar-group-plan.utilities";

import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarGroupRead,
  CountSlot,
  GroupExtras,
  GroupPageRead,
  OpenGroupStep,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Applies each level's period and span counts to their nodes. */
export function applyExtraAnswers(
  batch: Readonly<{
    counted: readonly CalendarEventsRead[];
    countSlots: readonly CountSlot[];
  }>,
  answers: readonly CalendarEventsRead[],
): void {
  const groups = Array.from([...batch.counted, ...answers], readGroupNodes);

  for (const { periods } of batch.countSlots) {
    if (periods === null) continue;

    const starts = readPeriodEdges(groups, periods.starts);
    const ends = readPeriodEdges(groups, periods.ends);

    for (const [key, counts] of periods.byKey) {
      const edges = {
        ends: ends.get(key) ?? new Map<string, number>(),
        starts: starts.get(key) ?? new Map<string, number>(),
      };

      counts.push(...countPeriods(edges, periods.window));
    }
  }

  applySpanCounts(batch.countSlots, groups);
}

/** Builds the further count calls for a wave's levels. */
export function buildExtraCalls(
  {
    extras,
    levels,
  }: Readonly<{
    extras: GroupExtras | undefined;
    levels: readonly GroupPageRead[];
  }>,
  first: Readonly<{
    answers: readonly CalendarEventsRead[];
    calls: readonly CalendarEventsCall[];
    slots: readonly { countFrom: number; countTo: number; parent: string }[];
  }>,
): {
  calls: CalendarEventsCall[];
  counted: readonly CalendarEventsRead[];
  countSlots: CountSlot[];
} {
  const calls: CalendarEventsCall[] = [];
  const countSlots: CountSlot[] = [];

  for (const page of levels) {
    const reads = planCountReads(calls, first, page.parent);

    countSlots.push({
      periods: toPeriodRead(page.nodes, reads, extras),
      spans: toSpanRead(page.nodes, reads, extras),
    });
  }

  return { calls, counted: first.answers, countSlots };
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

/** The API's path of the opened headings: each level and its key, `other` for those in none. */
export function toPathSlugs(
  levels: readonly string[],
  steps: readonly OpenGroupStep[],
): string[] {
  const path: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [at, { key }] of steps.entries()) {
    path.push(`${levels[at] ?? ""}/${key ?? OTHER_PATH_KEY}`);
  }

  return path;
}

// 🔏 Private Functions

/** Reads group nodes from an optional `CalendarEventsRead` answer. */
function readGroupNodes(
  answer: CalendarEventsRead | undefined,
): readonly CalendarGroupRead[] {
  return answer?.groupPage?.nodes ?? [];
}
