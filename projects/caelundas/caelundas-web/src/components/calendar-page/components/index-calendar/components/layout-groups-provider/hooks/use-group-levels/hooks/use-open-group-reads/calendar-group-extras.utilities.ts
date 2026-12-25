import {
  applySpanCounts,
  countDays,
  planCountReads,
  readDayEdges,
  toDayChanges,
  toDayRead,
  toSpanRead,
} from "./calendar-group-plan.utilities";

import type { FilterItemInput } from "../../../../../../../../../../graphql/generated/operations";
import type {
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarEventsVariables,
  CalendarGroupRead,
  CountSlot,
  GroupExtras,
  GroupPageRead,
  OpenGroupStep,
} from "../../../../../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/** Applies each level's day and span counts to their nodes. */
export function applyExtraAnswers(
  batch: Readonly<{
    counted: readonly CalendarEventsRead[];
    countSlots: readonly CountSlot[];
  }>,
  answers: readonly CalendarEventsRead[],
): void {
  const groups = Array.from([...batch.counted, ...answers], readGroupNodes);

  for (const { days } of batch.countSlots) {
    if (days === null) continue;

    const starts = readDayEdges(groups, days.starts);
    const ends = readDayEdges(groups, days.ends);

    for (const [key, counts] of days.byKey) {
      const edges = {
        ends: ends.get(key) ?? [],
        starts: starts.get(key) ?? [],
      };

      const changes = toDayChanges(edges, days.window.first);

      counts.push(...countDays(changes, days.window));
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
      days: toDayRead(page.nodes, reads, extras),
      spans: toSpanRead(page.nodes, reads, extras),
    });
  }

  return { calls, counted: first.answers, countSlots };
}

/** Appends open-group filter items for `path` onto `base.filtering`. */
export function buildPathFiltering(
  base: CalendarEventsVariables,
  path: readonly OpenGroupStep[],
): FilterItemInput[] {
  const filtering: FilterItemInput[] = [...(base.filtering ?? [])];
  const baseGrouping = base.grouping ?? [];

  for (const [stepIndex, step] of path.entries()) {
    if (step.key === null) {
      const entries = baseGrouping[stepIndex] ?? [];

      if (entries.length > 0) {
        filtering.push({
          negated: true,
          operator: "IS_ANY_OF",
          values: [...entries],
        });
      }
    } else {
      filtering.push({ operator: "IS_ANY_OF", values: [step.key] });
    }
  }

  return filtering;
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

// 🔏 Private Functions

/** Reads group nodes from an optional `CalendarEventsRead` answer. */
function readGroupNodes(
  answer: CalendarEventsRead | undefined,
): readonly CalendarGroupRead[] {
  return answer?.groupPage?.nodes ?? [];
}
