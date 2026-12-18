import { DEFAULT_PAGE_SIZE } from "../../../../../query-bar/components/page-strip/page-strip.constants";
import { DAY_MILLISECONDS } from "../../events-api.constants";
import { toGroupPages } from "../../use-group-levels.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";

import {
  readCalendarEvents,
  toCalendarEventsInput,
} from "./calendar-events-api.utilities";
import {
  applyExtraAnswers,
  buildExtraCalls,
  buildPathFiltering,
} from "./use-open-group-loader.utilities";

import type {
  PaginationInput,
  SelectionItemInput,
} from "../../../../../../graphql/generated/operations";
import type {
  BatchTarget,
  CalendarEventsCall,
  CalendarEventsRead,
  CalendarEventsVariables,
  EventPageRead,
  EventsReadQuery,
  GroupBatchRead,
  GroupNodeRead,
  GroupPageRead,
  GroupPagesOptions,
  OpenGroupCallQuery,
  OpenGroupStep,
} from "../../events-api.types";
import type { GroupLevelsQuery } from "../use-group-level-store/calendar-group-tree.types";

// 🌎 Public Functions

/**
 * Reads groups beneath each parent, opening `depth` levels through batched
 * `calendarEvents` requests.
 */
export async function findGroupPages(
  query: EventsReadQuery,
  options: GroupPagesOptions,
): Promise<GroupPageRead[]> {
  const withExtras: GroupLevelsQuery = {
    ...query,
    extras: options.extras,
    page: options.page.page,
    pageSize: options.page.limit,
  };
  const bases = {
    base: toCalendarEventsInput(withExtras),
    baseLeaf:
      options.depth > 1
        ? toCalendarEventsInput({ ...withExtras, extras: undefined })
        : undefined,
    basePrevious:
      options.extras?.compareToPrevious === true
        ? toCalendarEventsInput({
            ...withExtras,
            days: shiftPreviousDays(query.days),
          })
        : undefined,
  };
  const pages: GroupPageRead[] = [];
  let wave: {
    events: BatchTarget[];
    leafById: Map<string, GroupNodeRead>;
    levels: BatchTarget[];
  } = { events: [], leafById: new Map(), levels: [] };

  for (const parent of options.parents.length === 0
    ? [TOP_LEVEL]
    : options.parents) {
    wave.levels.push({ page: options.page.page, parent });
  }

  for (let remaining = options.depth; remaining > 0; remaining -= 1) {
    const plan = planWaveCalls(wave, { ...bases, limit: options.page.limit });

    if (plan.calls.length === 0) {
      break;
    }

    const answers = await readCalendarEvents(plan.calls);
    const levels = toGroupPages(answers, plan.levelSlots, withExtras);
    const extraBatch = buildExtraCalls(
      { current: bases.base, previous: bases.basePrevious },
      levels,
      options.extras,
    );

    applyExtraAnswers(
      extraBatch,
      await readCalendarEvents(extraBatch.calls),
      options.extras,
    );
    wave = advanceExpandWave(levels, answers, {
      eventSlots: plan.eventSlots,
      leafById: wave.leafById,
      pages,
    });
  }

  return pages;
}

/**
 * Parses a client group id (`/0:a/1:b` or `/0:`) into its ancestor key steps.
 */
export function parseGroupPath(parentId: string): OpenGroupStep[] {
  const steps: OpenGroupStep[] = [];

  for (const match of parentId.matchAll(/\/\d+:([^/]*)/gu)) {
    const rawKey = match[1] ?? "";

    steps.push({ key: rawKey === "" ? null : rawKey });
  }

  return steps;
}

/**
 * Reads group levels and leaf event pages in one batched `calendarEvents`
 * request, with batched follow-ups for `dayCounts` or `previews`.
 */
export async function readGroupBatch(
  query: GroupLevelsQuery,
  options: Readonly<{
    events: readonly BatchTarget[];
    levels: readonly BatchTarget[];
  }>,
): Promise<GroupBatchRead> {
  if (options.levels.length === 0 && options.events.length === 0) {
    return { events: [], levels: [] };
  }

  const { extras } = query;
  const base = toCalendarEventsInput(query);
  const baseLeaf =
    options.events.length > 0
      ? toCalendarEventsInput({ ...query, extras: undefined })
      : undefined;
  const basePrevious =
    extras?.compareToPrevious === true
      ? toCalendarEventsInput({ ...query, days: shiftPreviousDays(query.days) })
      : undefined;
  const plan = planWaveCalls(options, {
    base,
    baseLeaf,
    basePrevious,
    limit: query.pageSize ?? DEFAULT_PAGE_SIZE,
  });
  const answers = await readCalendarEvents(plan.calls);
  const levels = toGroupPages(answers, plan.levelSlots, query);
  const events = collectEventPages(answers, plan.eventSlots);
  const extraBatch = buildExtraCalls(
    { current: base, previous: basePrevious },
    levels,
    extras,
  );

  applyExtraAnswers(
    extraBatch,
    await readCalendarEvents(extraBatch.calls),
    extras,
  );

  return { events, levels };
}

/**
 * Builds one `calendarEvents` call for an opened group path, dropping one
 * grouping level per step and appending its filter.
 */
export function toOpenGroupCall(
  query: OpenGroupCallQuery,
  path: readonly OpenGroupStep[],
  pagination?: PaginationInput,
): CalendarEventsCall {
  const isLeaf = path.length >= (query.grouping?.levels?.length ?? 0);
  const base = toCalendarEventsInput(
    isLeaf ? { ...query, extras: undefined } : query,
  );
  const remaining = (base.grouping ?? []).slice(path.length);

  return assembleOpenCall(base, {
    filtering: buildPathFiltering(base, path),
    pagination: pagination ?? base.pagination,
    remaining,
    selection: selectOpenItems(base.selection, remaining.length > 0),
  });
}

// 🔏 Private Functions

/** Attaches answered leaf events and returns the next expand-all frontier. */
function advanceExpandWave(
  frontier: readonly GroupPageRead[],
  answers: readonly CalendarEventsRead[],
  previous: Readonly<{
    eventSlots: readonly { index: number; parent: string }[];
    leafById: ReadonlyMap<string, GroupNodeRead>;
    pages: GroupPageRead[];
  }>,
): {
  events: BatchTarget[];
  leafById: Map<string, GroupNodeRead>;
  levels: BatchTarget[];
} {
  previous.pages.push(...frontier);

  for (const slot of previous.eventSlots) {
    const leaf = previous.leafById.get(slot.parent);
    const page = answers[slot.index]?.eventPage;

    if (leaf && page) {
      leaf.events = page;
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

  return { events, leafById, levels };
}

/** Assembles one open-group `calendarEvents` call from prebuilt parts. */
function assembleOpenCall(
  base: CalendarEventsVariables,
  parts: Readonly<{
    filtering: CalendarEventsCall["filtering"];
    pagination: PaginationInput | undefined;
    remaining: string[][];
    selection: SelectionItemInput[];
  }>,
): CalendarEventsCall {
  const hasFiltering =
    Array.isArray(parts.filtering) && parts.filtering.length > 0;

  return {
    ...(hasFiltering ? { filtering: parts.filtering } : {}),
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

/** Builds all `calendarEvents` calls and result slots for one wave. */
function planWaveCalls(
  targets: Readonly<{
    events: readonly BatchTarget[];
    levels: readonly BatchTarget[];
  }>,
  context: Readonly<{
    base: CalendarEventsVariables;
    baseLeaf: CalendarEventsVariables | undefined;
    basePrevious: CalendarEventsVariables | undefined;
    limit: number;
  }>,
): {
  calls: CalendarEventsCall[];
  eventSlots: { index: number; parent: string }[];
  levelSlots: {
    currentIndex: number;
    parent: string;
    previousIndex?: number;
  }[];
} {
  const calls: CalendarEventsCall[] = [];
  const levelSlots: {
    currentIndex: number;
    parent: string;
    previousIndex?: number;
  }[] = [];
  const eventSlots: { index: number; parent: string }[] = [];

  for (const target of targets.levels) {
    const path = parseGroupPath(target.parent);
    const remaining = (context.base.grouping ?? []).slice(path.length);
    const selection = selectOpenItems(
      context.base.selection,
      remaining.length > 0,
    );

    levelSlots.push({
      currentIndex: calls.length,
      parent: target.parent,
      ...(context.basePrevious === undefined
        ? {}
        : { previousIndex: calls.length + 1 }),
    });
    calls.push(
      assembleOpenCall(context.base, {
        filtering: buildPathFiltering(context.base, path),
        pagination: { limit: context.limit, page: target.page },
        remaining,
        selection,
      }),
    );

    if (context.basePrevious !== undefined) {
      calls.push(
        assembleOpenCall(context.basePrevious, {
          filtering: buildPathFiltering(context.basePrevious, path),
          pagination: { limit: context.limit, page: target.page },
          remaining,
          selection,
        }),
      );
    }
  }

  for (const target of targets.events) {
    const leafBase = context.baseLeaf ?? context.base;

    eventSlots.push({ index: calls.length, parent: target.parent });
    calls.push(
      assembleOpenCall(leafBase, {
        filtering: buildPathFiltering(leafBase, parseGroupPath(target.parent)),
        pagination: { limit: context.limit, page: target.page },
        remaining: [],
        selection: selectOpenItems(leafBase.selection, false),
      }),
    );
  }

  return { calls, eventSlots, levelSlots };
}

/** Ensures `{ metric: "events" }` is present on grouped calls only. */
function selectOpenItems(
  selection: readonly SelectionItemInput[] | undefined,
  isGrouped: boolean,
): SelectionItemInput[] {
  const items = [...(selection ?? [])];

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

/** Shifts a `[first, last]` local-day range to the equal-length period immediately before it. */
function shiftPreviousDays(days: readonly [string, string]): [string, string] {
  const firstMs = Date.parse(`${days[0]}T00:00:00Z`);
  const lastMs = Date.parse(`${days[1]}T00:00:00Z`);
  const spanDays = Math.max(
    1,
    Math.round((lastMs - firstMs) / DAY_MILLISECONDS) + 1,
  );
  const previousFirst = new Date(firstMs - spanDays * DAY_MILLISECONDS)
    .toISOString()
    .slice(0, 10);
  const previousLast = new Date(firstMs - DAY_MILLISECONDS)
    .toISOString()
    .slice(0, 10);

  return [previousFirst, previousLast];
}
