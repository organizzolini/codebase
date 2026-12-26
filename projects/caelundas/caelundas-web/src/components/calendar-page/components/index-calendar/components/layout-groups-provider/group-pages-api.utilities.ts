import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { toPlacedRead } from "../calendar-providers/hooks/use-open-query/open-places.utilities";

import { toCalendarEventsInput } from "./hooks/use-group-levels/calendar-events-api.utilities";
import { TOP_LEVEL } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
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
  GroupNodeRead,
  GroupPageRead,
  GroupPagesOptions,
  OpenGroupCallContext,
  OpenGroupCallQuery,
  OpenGroupStep,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupLevelsQuery } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads groups beneath each parent, opening `depth` levels through
 * `calendarEvents` reads, each level's together.
 */
export async function findGroupPages(
  client: QueryClient,
  query: OpenGroupCallQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  let wave = initExpandWave(query, options);
  const bases = {
    current: toCalendarEventsInput(wave.query),
    leaf: toCalendarEventsInput({
      ...wave.query,
      extras: undefined,
      ...wave.query.leaf,
    }),
    previous: options.extras?.compareToPrevious
      ? toCalendarEventsInput({
          ...wave.query,
          previousPeriod: true,
        })
      : undefined,
  };

  while (wave.remaining > 0) {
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

    for (const target of wave.levels) {
      const at = {
        countFrom: plan.counts.length,
        currentIndex: plan.calls.length,
      };

      plan.calls.push(
        toCountedGroupCall(
          {
            ...wave.query,
            base: bases.current,
            extras: options.extras,
            pagination: { page: target.page, size: options.page.size },
          },
          target.parent,
          plan.counts,
        ),
        ...(bases.previous
          ? [
              toCountedGroupCall(
                {
                  ...wave.query,
                  base: bases.previous,
                  pagination: { page: target.page, size: options.page.size },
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

    for (const target of wave.events) {
      plan.eventSlots.push({
        index:
          plan.calls.push(
            toCountedGroupCall(
              {
                ...wave.query,
                base: bases.leaf,
                isLeaf: true,
                pagination: { page: target.page, size: options.page.size },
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
    const levels = toGroupPages(answers, plan.levelSlots, wave.query);
    const extraBatch = buildExtraCalls(
      { extras: options.extras, levels },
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
    wave = advanceExpandWave(levels, answers, {
      eventSlots: plan.eventSlots,
      wave,
    });
  }

  return wave.pages;
}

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

    const current = toOpenGroupCall(
      {
        ...query,
        base: bases.current,
        extras: query.extras,
        pagination: { page: target.page, size },
      },
      target.parent,
    );

    // Counted here, not beneath, to keep the call stack within its limit.
    appendCountCalls(current, query.extras, plan.counts);
    plan.calls.push(
      current,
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
    // A group's own id starts at its first slash, after the place it is open in.
    const place = target.parent.slice(0, target.parent.indexOf("/"));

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
                ...toPlacedRead(place, query.filter),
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

/** Builds one `calendarEvents` call for an opened path. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const { grouping } = context.base.query;
  const depth = steps.length + (context.isLeaf === true ? 0 : 1);
  const levels = (grouping?.levels ?? []).slice(0, depth);
  const opened = toPathSlugs(levels, steps.slice(0, levels.length));
  // Called here, not beneath, to keep the call stack within its limit.
  const call = assembleOpenCall(context.base, {
    // Every group is counted, though the strips ask other metrics or none.
    counted: toCountedMetrics(
      context.base.metrics,
      levels.length > opened.length,
    ),
    grouping: toKeptGrouping(levels, grouping?.filters),
    pagination: context.pagination,
    path: opened,
  });

  return call;
}

// 🔏 Private Functions

/** Attaches answered leaf events and returns the next expand-all frontier. */
function advanceExpandWave(
  frontier: readonly GroupPageRead[],
  answers: readonly CalendarEventsRead[],
  previous: Readonly<{
    eventSlots: readonly { index: number; parent: string }[];
    wave: {
      leafById: ReadonlyMap<string, GroupNodeRead>;
      pages: GroupPageRead[];
      query: GroupLevelsQuery;
      remaining: number;
    };
  }>,
): {
  events: BatchTarget[];
  leafById: Map<string, GroupNodeRead>;
  levels: BatchTarget[];
  pages: GroupPageRead[];
  query: GroupLevelsQuery;
  remaining: number;
} {
  previous.wave.pages.push(...frontier);

  for (const slot of previous.eventSlots) {
    const leaf = previous.wave.leafById.get(slot.parent);
    const answer = answers[slot.index];

    if (leaf && answer) {
      leaf.events = answer.eventPage;
    }
  }

  const levels: BatchTarget[] = [];
  const events: BatchTarget[] = [];
  const leafById = new Map<string, GroupNodeRead>();

  for (const page of frontier) {
    for (const node of page.nodes) {
      if (node.hasChildren) {
        levels.push({ page: 1, parent: node.id });
      } else {
        events.push({ page: 1, parent: node.id });
        leafById.set(node.id, node);
      }
    }
  }

  return {
    events,
    leafById,
    levels,
    pages: previous.wave.pages,
    query: previous.wave.query,
    remaining:
      levels.length + events.length > 0 ? previous.wave.remaining - 1 : 0,
  };
}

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

/** Initializes the first expand-all frontier and normalized query. */
function initExpandWave(
  query: OpenGroupCallQuery,
  options: GroupPagesOptions,
): {
  events: BatchTarget[];
  leafById: Map<string, GroupNodeRead>;
  levels: BatchTarget[];
  pages: GroupPageRead[];
  query: GroupLevelsQuery;
  remaining: number;
} {
  const levels: BatchTarget[] = [];

  for (const parent of options.parents.length === 0
    ? [TOP_LEVEL]
    : options.parents) {
    levels.push({ page: options.page.page, parent });
  }

  return {
    events: [],
    leafById: new Map(),
    levels,
    pages: [],
    query: {
      ...query,
      extras: options.extras,
      page: options.page.page,
      pageSize: options.page.size,
    },
    remaining: options.depth,
  };
}

/** An opened path's call, adding to any `counts` the reads that count its groups. */
function toCountedGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: string,
  counts?: CalendarEventsCall[],
): CalendarEventsCall {
  const call = toOpenGroupCall(context, path);

  if (counts) appendCountCalls(call, context.extras, counts);

  return call;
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
