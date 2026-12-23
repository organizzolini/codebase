import { readCalendarEvents } from "../../../../../calendar-frame/events-api.utilities";
import { ALL_TAGS_FIELD } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";
import { DEFAULT_PAGE_SIZE } from "../../../../../query-bar/components/layout-strips/components/page-strip/page-strip.constants";

import { toCalendarEventsInput } from "./hooks/use-group-levels/calendar-events-api.utilities";
import { TOP_LEVEL } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import {
  applyExtraAnswers,
  buildExtraCalls,
  buildPathFiltering,
  parseGroupPath,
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
        toOpenGroupCall(
          {
            ...wave.query,
            base: bases.current,
            extras: options.extras,
            pagination: { page: target.page, size: options.page.limit },
          },
          target.parent,
          plan.counts,
        ),
        ...(bases.previous
          ? [
              toOpenGroupCall(
                {
                  ...wave.query,
                  base: bases.previous,
                  pagination: { page: target.page, size: options.page.limit },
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
            toOpenGroupCall(
              {
                ...wave.query,
                base: bases.leaf,
                isLeaf: true,
                pagination: { page: target.page, size: options.page.limit },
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
      bases,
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
      options.extras,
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
 * with a follow-up for `previews`.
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
  const limit = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const bases = {
    current: toCalendarEventsInput(query),
    leaf: toCalendarEventsInput({
      ...query,
      extras: undefined,
      ...query.leaf,
    }),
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
          pagination: { page: target.page, size: limit },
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
                pagination: { page: target.page, size: limit },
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
              base: bases.leaf,
              isLeaf: true,
              pagination: { page: target.page, size: limit },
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
    bases,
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
    query.extras,
  );

  return { events: collectEventPages(answers, plan.eventSlots), levels };
}

/** Builds one `calendarEvents` call for an opened path, adding to `counts` the reads that count its groups. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
  counts: CalendarEventsCall[] = [],
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const remaining = context.isLeaf
    ? []
    : resolveRemainingGrouping(
        context,
        steps,
        readNextLevelField(context.grouping, steps.length),
      );

  const call = assembleOpenCall(context.base, {
    filtering: buildPathFiltering(context.base, steps),
    pagination: context.pagination ?? context.base.pagination,
    remaining,
    selection: selectOpenItems(context.base.selection, remaining.length > 0),
  });

  appendCountCalls(call, context.extras, counts);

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

/** Assembles one open-group `calendarEvents` call from prebuilt parts. */
function assembleOpenCall(
  base: OpenGroupCallContext["base"],
  parts: Readonly<{
    filtering: CalendarEventsCall["filtering"];
    pagination: OpenGroupCallContext["pagination"];
    remaining: string[][];
    selection: string[];
  }>,
): CalendarEventsCall {
  return {
    ...(Array.isArray(parts.filtering) && parts.filtering.length > 0
      ? { filtering: parts.filtering }
      : {}),
    ...(parts.remaining.length > 0 ? { grouping: parts.remaining } : {}),
    ...(parts.pagination ? { pagination: parts.pagination } : {}),
    ...(parts.selection.length > 0 ? { selection: parts.selection } : {}),
    ...(base.sorting ? { sorting: base.sorting } : {}),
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
      pageSize: options.page.limit,
    },
    remaining: options.depth,
  };
}

/** Reads the grouping field at `depth`, or undefined when past the last level. */
function readNextLevelField(
  grouping: OpenGroupCallContext["grouping"],
  depth: number,
): string | undefined {
  return grouping?.levels?.[depth]?.field;
}

/** Computes remaining grouping levels for an opened path, scoping `tag:*` to the opened parent. */
function resolveRemainingGrouping(
  context: Readonly<OpenGroupCallContext>,
  steps: readonly OpenGroupStep[],
  nextField: string | undefined,
): string[][] {
  const baseGrouping = context.base.grouping ?? [];

  if (steps.length >= baseGrouping.length) {
    return [];
  }

  const lastStep = steps.at(-1);

  if (lastStep === undefined || nextField !== ALL_TAGS_FIELD) {
    return baseGrouping.slice(steps.length, steps.length + 1);
  }

  if (lastStep.key === null) {
    return [];
  }

  const parents = context.groupableParents;

  return parents === undefined || parents.includes(lastStep.key)
    ? [[lastStep.key]]
    : [];
}

/** Ensures `events` is selected on grouped calls. */
function selectOpenItems(
  selection: readonly string[] | undefined,
  isGrouped: boolean,
): string[] {
  const names = [...(selection ?? [])];

  return !isGrouped || names.includes("events") ? names : [...names, "events"];
}
