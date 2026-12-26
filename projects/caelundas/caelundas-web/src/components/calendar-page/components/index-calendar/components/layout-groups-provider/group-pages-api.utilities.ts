import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toPlacedRead } from "../calendar-providers/hooks/use-open-query/open-places.utilities";

import {
  listClauses,
  toCalendarEventsInput,
} from "./hooks/use-group-levels/calendar-events-api.utilities";
import {
  applyExtraAnswers,
  buildExtraCalls,
  parseGroupPath,
  toPathSlugs,
} from "./hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-extras.utilities";
import { appendCountCalls } from "./hooks/use-group-levels/hooks/use-open-group-reads/calendar-group-plan.utilities";
import { toGroupPages } from "./hooks/use-group-levels/use-group-levels.utilities";

import type {
  BatchTarget,
  CalendarEventsCall,
  CalendarEventsRead,
  EventPageRead,
  GroupBatchRead,
  OpenGroupCallContext,
  OpenGroupStep,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads group levels and leaf event pages together through `calendarEvents`,
 * with a follow-up for further counts.
 */
export async function readGroupBatch(
  client: QueryClient,
  query: GroupLevelsQuery,
  options: Readonly<{
    events: readonly BatchTarget[];
    levels: readonly BatchTarget[];
    signal?: AbortSignal | undefined;
  }>,
): Promise<GroupBatchRead> {
  const size = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const bases = {
    current: toCalendarEventsInput(query),
    previous: query.extras?.compareToPrevious
      ? toCalendarEventsInput({
          ...query,
          previousPeriod: true,
        })
      : undefined,
  };
  const plan = {
    calls: [] as CalendarEventsCall[],
    counts: [] as CalendarEventsCall[],
    eventSlots: [] as { index: number; parent: string }[],
    levelSlots: [] as {
      countFrom: number;
      countTo: number;
      currentIndex: number;
      parent: string;
      previousIndex?: number;
    }[],
  };

  for (const target of options.levels) {
    const at = {
      countFrom: plan.counts.length,
      currentIndex: plan.calls.length,
    };

    plan.calls.push(
      toOpenGroupCall(
        {
          ...query,
          base: bases.current,
          extras: query.extras,
          pagination: { page: target.page, size },
        },
        target.parent,
        plan.counts,
      ),
      ...(bases.previous
        ? [
            toOpenGroupCall(
              {
                ...query,
                base: bases.previous,
                pagination: { page: target.page, size },
              },
              target.parent,
            ),
          ]
        : []),
    );
    plan.levelSlots.push({
      ...at,
      countTo: plan.counts.length,
      parent: target.parent,
      ...(bases.previous ? { previousIndex: at.currentIndex + 1 } : {}),
    });
  }

  for (const target of options.events) {
    plan.eventSlots.push({
      index:
        plan.calls.push(
          toOpenGroupCall(
            {
              ...query,
              base: toCalendarEventsInput({
                ...query,
                extras: undefined,
                ...query.leaf,
                // A group's own id starts at its first slash, after its place.
                ...toPlacedRead(
                  target.parent.slice(0, target.parent.indexOf("/")),
                  query.filter,
                ),
              }),
              isLeaf: true,
              pagination: { page: target.page, size },
            },
            target.parent,
          ),
        ) - 1,
      parent: target.parent,
    });
  }

  const answers = await readCalendarEvents(
    client,
    [...plan.calls, ...plan.counts],
    options.signal,
  );
  const levels = toGroupPages(answers, plan.levelSlots, query);
  const extraBatch = buildExtraCalls(
    { extras: query.extras, levels },
    {
      answers: answers.slice(plan.calls.length),
      calls: plan.counts,
      slots: plan.levelSlots,
    },
  );

  applyExtraAnswers(
    extraBatch,
    await readCalendarEvents(client, extraBatch.calls, options.signal),
  );

  return { events: collectEventPages(answers, plan.eventSlots), levels };
}

/** Builds one `calendarEvents` call for an opened path, adding to any `counts` the reads that count its groups. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
  counts?: CalendarEventsCall[],
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const grouping = context.base.query.grouping ?? { levels: [] };
  const depth = steps.length + (context.isLeaf === true ? 0 : 1);
  const levels = grouping.levels.slice(0, depth);
  const opened = toPathSlugs(levels, steps.slice(0, levels.length));
  const isGrouped = levels.length > opened.length;
  const call = assembleOpenCall(context.base, {
    // Every group is counted, though the strips ask other metrics or none.
    counted: toCountedMetrics(context.base.metrics, isGrouped),
    grouping: toKeptGrouping(levels, grouping.filters),
    pagination: context.pagination,
    path: opened,
  });

  if (counts && isGrouped && call.query.grouping) {
    appendCountCalls(
      {
        ...call.query,
        clauses: listClauses(call.query.filtering?.root),
        grouping: call.query.grouping,
      },
      context.extras,
      counts,
    );
  }

  return call;
}

// 🔏 Private Functions

/**
 * The call for one opened path: the levels down to the next, or, at a leaf, to
 * the path alone, which answers its events.
 */
function assembleOpenCall(
  base: OpenGroupCallContext["base"],
  parts: Readonly<{
    counted: string[];
    grouping: Partial<Pick<CalendarEventsCall["query"], "grouping">>;
    pagination: OpenGroupCallContext["pagination"];
    path: string[];
  }>,
): CalendarEventsCall {
  const { counted, grouping, path } = parts;
  const query = { ...base.query };

  delete query.grouping;

  return {
    ...(counted.length > 0 ? { metrics: counted } : {}),
    query: {
      ...query,
      ...grouping,
      pagination: { ...base.query.pagination, ...parts.pagination },
      ...(path.length > 0 ? { path } : {}),
    },
  };
}

/** Collects returned event pages from a wave's answers. */
function collectEventPages(
  answers: readonly CalendarEventsRead[],
  eventSlots: readonly { index: number; parent: string }[],
): { parent: string; read: EventPageRead }[] {
  const events: { parent: string; read: EventPageRead }[] = [];

  for (const slot of eventSlots) {
    const page = answers[slot.index]?.eventPage;

    if (page !== null && page !== undefined) {
      events.push({ parent: slot.parent, read: page });
    }
  }

  return events;
}

/** The metrics a call asks, with `events` among them when it answers groups. */
function toCountedMetrics(
  metrics: readonly string[] | undefined,
  isGrouped: boolean,
): string[] {
  const names = [...(metrics ?? [])];

  return !isGrouped || names.includes("events") ? names : [...names, "events"];
}

/** The grouping down to the levels a call reads, keeping their headings. */
function toKeptGrouping(
  levels: string[],
  headings: null | readonly string[] | undefined,
): Partial<Pick<CalendarEventsCall["query"], "grouping">> {
  if (levels.length === 0) return {};

  const kept = new Set(levels);
  const filters: string[] = [];

  // A loop, not a callback, keeps the call stack within its limit.
  for (const filter of headings ?? []) {
    if (kept.has(filter.slice(0, filter.indexOf("/")))) filters.push(filter);
  }

  return {
    grouping: { ...(filters.length > 0 ? { filters } : {}), levels },
  };
}
