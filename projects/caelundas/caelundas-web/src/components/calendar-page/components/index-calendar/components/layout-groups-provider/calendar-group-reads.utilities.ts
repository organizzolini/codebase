import { DEFAULT_PAGE_SIZE } from "../../../../../layouts/components/layout-sections/calendar-reads.constants";

import { readGroupBatch } from "./group-pages-api.utilities";
import {
  applyEvents,
  applyPages,
  dropEmptyPlaces,
  emptyStore,
  findMissing,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { OPEN_GROUP_KEY } from "./hooks/use-group-levels/hooks/use-open-group-reads/use-open-group-reads.constants";

import type {
  BatchTarget,
  EventSpan,
  GroupBatchRead,
  GroupPagesOptions,
} from "../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupLevelsStore,
  GroupTree,
  GroupTreeOptions,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { PageRead } from "./hooks/use-group-levels/hooks/use-open-group-reads/use-open-group-reads.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** One parent's page, read as a query of its own. */
export function groupPageOptions(
  client: QueryClient,
  { query }: Pick<GroupTree, "query">,
  { isEvents, page, parent }: Omit<PageRead, "isOpen">,
): {
  queryFn: (context: { signal: AbortSignal }) => Promise<GroupBatchRead>;
  queryKey: readonly unknown[];
  retry: false;
} {
  const targets = [{ page, parent }];

  return {
    queryFn: async ({ signal }): Promise<GroupBatchRead> =>
      readGroupBatch(client, query, {
        events: isEvents ? targets : [],
        levels: isEvents ? [] : targets,
        signal,
      }),
    queryKey: [OPEN_GROUP_KEY, query, isEvents, parent, page],
    // Each read retries itself; this only composes them.
    retry: false,
  };
}

/**
 * Reads the top level, each open group's children, and each open leaf's events
 * through `calendarEvents`, together; every remaining page when asked.
 */
export async function readGroupTree(
  client: QueryClient,
  query: GroupLevelsQuery,
  options: Readonly<GroupTreeOptions>,
): Promise<GroupTree> {
  const { isEveryPage, open, signal } = options;
  const size = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const levelCount = query.grouping?.levels.length ?? 0;
  const key = JSON.stringify(query);
  let store = emptyStore(key);

  const scope = { levelCount, spans: query.extras?.spans };

  for (
    let missing = listMissing(store, open, scope);
    missing.isAny;
    missing = listMissing(store, open, scope)
  ) {
    let wave = buildInitialWave(missing, query);

    while (wave.levels.length > 0 || wave.events.length > 0) {
      const answered = await readGroupBatch(client, query, {
        ...wave,
        signal,
      });

      store = mergeWave(store, key, answered);
      wave = buildNextWave(wave, answered, isEveryPage);
    }

    store = holdEmpty(store, missing, size);
  }

  return { query, store };
}

/**
 * The options for a page of the groups beneath parents, which Expand all reads by.
 */
export function toGroupPagesOptions(
  query: GroupLevelsQuery,
  options: Readonly<{
    depth: number;
    page: number;
    parents: readonly string[];
  }>,
): GroupPagesOptions {
  return {
    depth: options.depth,
    extras: query.extras,
    page: { page: options.page, size: query.pageSize ?? DEFAULT_PAGE_SIZE },
    parents: options.parents,
  };
}

// 🔏 Private Functions

/** Builds the first wave's level and event targets from what is missing. */
function buildInitialWave(
  missing: Readonly<{ events: string[]; parents: string[]; top: boolean }>,
  query: GroupLevelsQuery,
): { events: BatchTarget[]; levels: BatchTarget[] } {
  const levels: BatchTarget[] = missing.top
    ? [{ page: query.page ?? 1, parent: TOP_LEVEL }]
    : [];

  for (const parent of missing.parents) {
    levels.push({ page: 1, parent });
  }

  const events: BatchTarget[] = [];

  for (const parent of missing.events) {
    events.push({ page: 1, parent });
  }

  return { events, levels };
}

/** Computes follow-up page targets from asked pages and returned page counts. */
function buildNextWave(
  asked: Readonly<{ events: BatchTarget[]; levels: BatchTarget[] }>,
  answered: GroupBatchRead,
  isEveryPage: boolean,
): { events: BatchTarget[]; levels: BatchTarget[] } {
  if (!isEveryPage) {
    return { events: [], levels: [] };
  }
  const levelPages = new Map(
    asked.levels.map((target) => [target.parent, target.page]),
  );
  const eventPages = new Map(
    asked.events.map((target) => [target.parent, target.page]),
  );
  const levels: BatchTarget[] = [];
  const events: BatchTarget[] = [];

  for (const level of answered.levels) {
    const page = levelPages.get(level.parent) ?? 1;

    if (page < level.page.count) {
      levels.push({ page: page + 1, parent: level.parent });
    }
  }

  for (const entry of answered.events) {
    const page = eventPages.get(entry.parent) ?? 1;

    if (page < entry.read.page.count) {
      events.push({ page: page + 1, parent: entry.parent });
    }
  }

  return { events, levels };
}

/** Keeps an empty level, or no events, for targets an answer left absent. */
function holdEmpty(
  store: GroupLevelsStore,
  asked: Readonly<{ events: string[]; parents: string[]; top: boolean }>,
  size: number,
): GroupLevelsStore {
  const events = new Map(store.events);
  const levels = new Map(store.levels);
  const page = { count: 1, page: 1, size, total: 0 };
  const parents = asked.top ? [TOP_LEVEL, ...asked.parents] : asked.parents;

  for (const parent of parents) {
    if (!levels.has(parent)) {
      levels.set(parent, { nodes: [], page });
    }
  }

  for (const parent of asked.events) {
    if (!events.has(parent)) {
      events.set(parent, { events: [], page });
    }
  }

  return { ...store, events, levels };
}

/** What the open groups still lack of the store. */
function listMissing(
  store: GroupLevelsStore,
  open: readonly string[],
  scope: Readonly<{
    levelCount: number;
    spans: readonly EventSpan[] | undefined;
  }>,
): { events: string[]; isAny: boolean; parents: string[]; top: boolean } {
  const missing = findMissing(store, open, scope.levelCount);
  const { parents } = missing;
  const events = dropEmptyPlaces(store, missing.events, scope.spans);
  const top = !store.levels.has(TOP_LEVEL);

  return {
    events,
    isAny: top || parents.length > 0 || events.length > 0,
    parents,
    top,
  };
}

/** Merges one wave's returned levels and event pages into `store`. */
function mergeWave(
  store: GroupLevelsStore,
  key: string,
  answered: GroupBatchRead,
): GroupLevelsStore {
  let next =
    answered.levels.length > 0
      ? applyPages(store, key, answered.levels)
      : store;

  for (const entry of answered.events) {
    next = applyEvents(next, key, entry);
  }

  return next;
}
