import { DEFAULT_PAGE_SIZE } from "../../../page-strip/page-strip.constants";
import { findEventPage } from "../data-api/events-api.utilities";
import { findGroupPages } from "../data-api/group-pages-api.utilities";

import {
  applyEvents,
  applyPages,
  countGroupLevels,
  emptyStore,
  findMissing,
  toParents,
} from "./calendar-group-store.utilities";
import {
  MAXIMUM_EVENT_READS,
  TOP_LEVEL,
} from "./calendar-group-tree.constants";

import type {
  EventsReadQuery,
  GroupPageRead,
  GroupPagesOptions,
  PageQuery,
} from "../data-api/events-api.types";
import type {
  GroupLevelsQuery,
  GroupTree,
  GroupTreeOptions,
  HeldTree,
  LevelRead,
  MissingReads,
} from "./calendar-group-tree.types";

// 🌎 Public Functions

/**
 * Reads the top level, each open group's children and each open leaf's events; every page when asked.
 */
export async function readGroupTree(
  query: GroupLevelsQuery,
  options: Readonly<GroupTreeOptions>,
): Promise<GroupTree> {
  const { isEveryPage, open } = options;
  const held: HeldTree = {
    isFailed: false,
    store: emptyStore(JSON.stringify(query)),
  };
  const levelCount = countGroupLevels(query.grouping);

  // A group the first read took for a parent may hold events, so what is still lacking is asked again, until nothing is.
  for (
    let missing = listMissing(held, open, levelCount);
    missing.isAny;
    missing = listMissing(held, open, levelCount)
  ) {
    const reads: Promise<void>[] = [];
    const queue = [...missing.events];
    // Counted first: each worker takes a group off the queue as it starts.
    const workers = Math.min(MAXIMUM_EVENT_READS, queue.length);

    // The API reads the top level only when no parent is named, so it is a request of its own, beside the open groups'.
    if (missing.top) {
      reads.push(
        readLevelPages(query, held, {
          isEveryPage,
          read: { page: query.page ?? 1, parents: [] },
        }),
      );
    }

    if (missing.parents.length > 0) {
      reads.push(
        readLevelPages(query, held, {
          isEveryPage,
          read: { page: 1, parents: missing.parents },
        }),
      );
    }

    for (let worker = 0; worker < workers; worker += 1) {
      reads.push(readEventPages(query, held, { isEveryPage, queue }));
    }

    // The first failure rejects this, and the reads left are told to stop; each is still observed, so none fails unseen.
    await Promise.all(reads);
    holdEmpty(held, missing, query.pageSize ?? DEFAULT_PAGE_SIZE);
  }

  return { query, store: held.store };
}

/**
 * The request for a page of a group's events, which the tree and the hook share.
 */
export function toEventPageQuery(
  query: GroupLevelsQuery,
  options: Readonly<{ page: number; parent: string }>,
): EventsReadQuery & { page: PageQuery; parent: string } {
  return {
    ...query,
    page: { limit: query.pageSize ?? DEFAULT_PAGE_SIZE, page: options.page },
    parent: options.parent,
  };
}

/**
 * The options for a page of the groups beneath parents, which the tree and the hook share.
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
    page: { limit: query.pageSize ?? DEFAULT_PAGE_SIZE, page: options.page },
    parents: options.parents,
  };
}

// 🔏 Private Functions

/**
 * Keeps an empty level, or no events, for what a read asked and its answers held nothing for, so it is not asked again.
 */
function holdEmpty(
  held: HeldTree,
  asked: Readonly<MissingReads>,
  limit: number,
): void {
  const { store } = held;
  const events = new Map(store.events);
  const levels = new Map(store.levels);
  const page = { count: 1, limit, page: 1, total: 0 };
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

  held.store = { ...store, events, levels };
}

/**
 * The page after the one asked, of each level an answer left with pages to read; the answer's own page number is not trusted.
 */
function listLaterPages(
  answered: readonly GroupPageRead[],
  asked: number,
): LevelRead[] {
  const reads: LevelRead[] = [];

  for (const { page, parent } of answered) {
    if (asked < page.count) {
      reads.push({ page: asked + 1, parents: toParents(parent) });
    }
  }

  return reads;
}

/**
 * What the open groups still lack of the store.
 */
function listMissing(
  held: HeldTree,
  open: readonly string[],
  levelCount: number,
): MissingReads {
  const { events, parents } = findMissing(held.store, open, levelCount);
  const top = !held.store.levels.has(TOP_LEVEL);

  return {
    events,
    isAny: top || parents.length > 0 || events.length > 0,
    parents,
    top,
  };
}

/**
 * Reads the events of each queued group a page at a time; the first page alone unless every page is asked.
 */
async function readEventPages(
  query: GroupLevelsQuery,
  held: HeldTree,
  options: Readonly<{ isEveryPage: boolean; queue: string[] }>,
): Promise<void> {
  const { isEveryPage, queue } = options;
  // A read of another worker may fail at any await, which narrowing the flag in place would hide.
  const isStopped = (): boolean => held.isFailed;

  try {
    for (
      let parent = queue.shift();
      parent !== undefined && !isStopped();
      parent = queue.shift()
    ) {
      // The events of one group are read in order, as a page's place is only known from the one before; a read that failed elsewhere ends them.
      for (let count = 1, page = 1; page <= count && !isStopped(); page += 1) {
        const read = await findEventPage(
          toEventPageQuery(query, { page, parent }),
        );

        held.store = applyEvents(held.store, held.store.key, { parent, read });
        count = isEveryPage ? read.page.count : 0;
      }
    }
  } catch (error) {
    held.isFailed = true;
    throw error;
  }
}

/**
 * Reads the groups a request names, then each level's later pages when every page is asked.
 */
async function readLevelPages(
  query: GroupLevelsQuery,
  held: HeldTree,
  options: Readonly<{ isEveryPage: boolean; read: LevelRead }>,
): Promise<void> {
  const reads = [options.read];

  try {
    for (
      let read = reads.shift();
      read !== undefined && !held.isFailed;
      read = reads.shift()
    ) {
      const answered = await findGroupPages(
        query,
        toGroupPagesOptions(query, {
          depth: 1,
          page: read.page,
          parents: read.parents,
        }),
      );

      held.store = applyPages(held.store, held.store.key, answered);

      if (options.isEveryPage) {
        reads.push(...listLaterPages(answered, read.page));
      }
    }
  } catch (error) {
    held.isFailed = true;
    throw error;
  }
}
