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
} from "./hooks/use-group-levels/hooks/use-open-group-loader/calendar-group-extras.utilities";
import { toGroupPages } from "./hooks/use-group-levels/use-group-levels.utilities";

import type { SelectionItemInput } from "../../../../../../graphql/generated/operations";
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

// 🌎 Public Functions

/**
 * Reads groups beneath each parent, opening `depth` levels through batched
 * `calendarEvents` requests.
 */
export async function findGroupPages(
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
          // Only metrics are compared, so the previous period counts no days.
          extras: { ...options.extras, days: false },
          previousPeriod: true,
        })
      : undefined,
  };

  while (wave.remaining > 0) {
    const plan = {
      calls: [] as CalendarEventsCall[],
      eventSlots: [] as { index: number; parent: string }[],
      levelSlots: [] as {
        currentIndex: number;
        parent: string;
        previousIndex?: number;
      }[],
    };

    for (const target of wave.levels) {
      plan.levelSlots.push({
        currentIndex: plan.calls.length,
        parent: target.parent,
        ...(bases.previous ? { previousIndex: plan.calls.length + 1 } : {}),
      });
      plan.calls.push(
        toOpenGroupCall(
          {
            ...wave.query,
            base: bases.current,
            pagination: { limit: options.page.limit, page: target.page },
          },
          target.parent,
        ),
        ...(bases.previous
          ? [
              toOpenGroupCall(
                {
                  ...wave.query,
                  base: bases.previous,
                  pagination: { limit: options.page.limit, page: target.page },
                },
                target.parent,
              ),
            ]
          : []),
      );
    }

    for (const target of wave.events) {
      plan.eventSlots.push({ index: plan.calls.length, parent: target.parent });
      plan.calls.push(
        toOpenGroupCall(
          {
            ...wave.query,
            base: bases.leaf,
            isLeaf: true,
            pagination: { limit: options.page.limit, page: target.page },
          },
          target.parent,
        ),
      );
    }

    const answers = await readCalendarEvents(plan.calls);
    const levels = toGroupPages(answers, plan.levelSlots, wave.query);
    const extraBatch = buildExtraCalls(bases, levels, options.extras);

    applyExtraAnswers(
      extraBatch,
      await readCalendarEvents(extraBatch.calls),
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
 * Reads group levels and leaf event pages in one batched `calendarEvents`
 * request, with a batched follow-up for `previews`.
 */
export async function readGroupBatch(
  query: GroupLevelsQuery,
  options: Readonly<{
    events: readonly BatchTarget[];
    levels: readonly BatchTarget[];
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
          // Only metrics are compared, so the previous period counts no days.
          extras: { ...query.extras, days: false },
          previousPeriod: true,
        })
      : undefined,
  };
  const plan = {
    calls: [] as CalendarEventsCall[],
    eventSlots: [] as { index: number; parent: string }[],
    levelSlots: [] as {
      currentIndex: number;
      parent: string;
      previousIndex?: number;
    }[],
  };

  for (const target of options.levels) {
    plan.levelSlots.push({
      currentIndex: plan.calls.length,
      parent: target.parent,
      ...(bases.previous ? { previousIndex: plan.calls.length + 1 } : {}),
    });
    plan.calls.push(
      toOpenGroupCall(
        {
          ...query,
          base: bases.current,
          pagination: { limit, page: target.page },
        },
        target.parent,
      ),
      ...(bases.previous
        ? [
            toOpenGroupCall(
              {
                ...query,
                base: bases.previous,
                pagination: { limit, page: target.page },
              },
              target.parent,
            ),
          ]
        : []),
    );
  }

  for (const target of options.events) {
    plan.eventSlots.push({ index: plan.calls.length, parent: target.parent });
    plan.calls.push(
      toOpenGroupCall(
        {
          ...query,
          base: bases.leaf,
          isLeaf: true,
          pagination: { limit, page: target.page },
        },
        target.parent,
      ),
    );
  }

  const answers = await readCalendarEvents(plan.calls);
  const levels = toGroupPages(answers, plan.levelSlots, query);
  const extraBatch = buildExtraCalls(bases, levels, query.extras);

  applyExtraAnswers(
    extraBatch,
    await readCalendarEvents(extraBatch.calls),
    query.extras,
  );

  return { events: collectEventPages(answers, plan.eventSlots), levels };
}

/** Builds one `calendarEvents` call for an opened path, scoping `tag:*` levels and appending path filters. */
export function toOpenGroupCall(
  context: Readonly<OpenGroupCallContext>,
  path: readonly OpenGroupStep[] | string,
): CalendarEventsCall {
  const steps = typeof path === "string" ? parseGroupPath(path) : path;
  const remaining = context.isLeaf
    ? []
    : resolveRemainingGrouping(
        context,
        steps,
        readNextLevelField(context.grouping, steps.length),
      );

  return assembleOpenCall(context.base, {
    filtering: buildPathFiltering(context.base, steps),
    pagination: context.pagination ?? context.base.pagination,
    remaining,
    selection: selectOpenItems(context.base.selection, remaining.length > 0),
  });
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
    selection: SelectionItemInput[];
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

/** Collects returned event pages from a wave's batched answers. */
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
    return baseGrouping.slice(steps.length);
  }

  if (lastStep.key === null) {
    return [];
  }

  const parents = context.groupableParents;

  return parents === undefined || parents.includes(lastStep.key)
    ? [[lastStep.key]]
    : [];
}

/** Ensures `{ metric: "events" }` on grouped calls, and counts days on no others. */
function selectOpenItems(
  selection: readonly SelectionItemInput[] | undefined,
  isGrouped: boolean,
): SelectionItemInput[] {
  const items: SelectionItemInput[] = [];

  // A loop rather than a callback keeps the call stack shallow.
  for (const item of selection ?? []) {
    if (isGrouped || item.days !== true) {
      items.push(item);
    }
  }

  if (!isGrouped) {
    return items;
  }

  for (const item of items) {
    if (item.metric === "events") {
      return items;
    }
  }

  items.push({ metric: "events" });

  return items;
}
