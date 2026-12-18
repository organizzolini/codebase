import { askedLinks, loadedKeys } from "./calendar-follow.constants";
import { getCalendarReloadKey } from "./components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { OPENING_VIEW_SEARCH } from "./components/view-strip/view-strip.constants";

import type {
  FollowOptions,
  KeyedLink,
  LinkSearch,
  ReadOutcome,
} from "./calendar-follow.types";

// 🌎 Public Functions

/**
 * Records the link a navigation asked for, and answers whether to reload: for another link, or while a load runs.
 */
export function answerReload(
  search: LinkSearch,
  options: Readonly<{ isPreload: boolean }>,
): boolean {
  const key = getCalendarReloadKey(search);

  if (!options.isPreload) {
    const { reading } = askedLinks;

    askedLinks.count += 1;
    askedLinks.link = { key, search };

    // A read of another link is no longer wanted; one of this link's own key is.
    if (reading !== undefined && reading.key !== key) {
      reading.controller.abort();
    }
  }

  return key !== loadedKeys.current || askedLinks.run !== undefined;
}

/**
 * Reads the link, then each later link a navigation asked for, until the last read is the last link asked for.
 */
export async function readFollowing<TLoaded>(
  first: LinkSearch,
  options: Readonly<FollowOptions<TLoaded>>,
): Promise<TLoaded> {
  const run = {};
  const startCount = askedLinks.count;
  const firstLink = { key: getCalendarReloadKey(first), search: first };

  askedLinks.run = run;

  try {
    const { link, outcome } = await readUntilCurrent(firstLink, options);

    // The read is that of the last link asked for, so its failure is the one to show.
    if (outcome.isFailed) {
      throw outcome.error;
    }

    // Only the run in progress says what is loaded: a run replaced, as by a reload, leaves the key of the later one.
    if (
      askedLinks.run === run &&
      (!options.isPreload || askedLinks.count !== startCount)
    ) {
      loadedKeys.current = link.key;
    }

    return outcome.value;
  } finally {
    // An older run that ends after a later one began must leave it running.
    if (askedLinks.run === run) {
      askedLinks.reading = undefined;
      askedLinks.run = undefined;
    }
  }
}

/**
 * Forgets the links asked for, the one loaded and the run in progress, so a test starts as a page just opened does.
 */
export function resetFollowing(): void {
  loadedKeys.current = "";
  askedLinks.count = 0;
  askedLinks.link = undefined;
  askedLinks.reading = undefined;
  askedLinks.run = undefined;
}

/**
 * Expands a bare opening link to Signs's parameters before the first load begins.
 */
export function toOpeningSearch(search: LinkSearch): LinkSearch {
  return loadedKeys.current === "" &&
    search["filter"] === undefined &&
    search["group"] === undefined &&
    search["sort"] === undefined
    ? { ...search, ...OPENING_VIEW_SEARCH }
    : search;
}

// 🔏 Private Functions

/**
 * The link a navigation asked for since the count, when its key is not the one read or the read was dropped for it.
 */
function findLaterLink(
  read: KeyedLink,
  count: number,
  outcome: Readonly<ReadOutcome<unknown>>,
): KeyedLink | undefined {
  const { link } = askedLinks;
  // A read dropped for a later link ended for it, whatever key that link has now.
  const isDropped = outcome.isFailed && outcome.isDropped;

  return link === undefined ||
    askedLinks.count === count ||
    (link.key === read.key && !isDropped)
    ? undefined
    : link;
}

/**
 * Reads the link, and each link asked for since that differs from the one read, and answers the last read with its link.
 */
async function readUntilCurrent<TLoaded>(
  first: KeyedLink,
  options: Readonly<FollowOptions<TLoaded>>,
): Promise<{ link: KeyedLink; outcome: ReadOutcome<TLoaded> }> {
  const { abortController } = options;
  let link = first;
  let count = askedLinks.count;
  let outcome = await settleRead(link, options);

  for (
    let later = findLaterLink(link, count, outcome);
    later !== undefined && !abortController.signal.aborted;
    later = findLaterLink(link, count, outcome)
  ) {
    link = later;
    count = askedLinks.count;
    outcome = await settleRead(link, options);
  }

  return { link, outcome };
}

/**
 * Reads the link, aborting it when a link with another key is asked for, and says how it ended; a failure can wait.
 */
async function settleRead<TLoaded>(
  link: KeyedLink,
  options: Readonly<FollowOptions<TLoaded>>,
): Promise<ReadOutcome<TLoaded>> {
  const controller = new AbortController();
  const signal = AbortSignal.any([
    controller.signal,
    options.abortController.signal,
  ]);

  askedLinks.reading = { controller, key: link.key };

  try {
    const value = await options.read(link.search, signal);

    return { isDropped: controller.signal.aborted, isFailed: false, value };
  } catch (error) {
    return { error, isDropped: controller.signal.aborted, isFailed: true };
  }
}
