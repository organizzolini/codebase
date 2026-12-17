import { getCalendarReloadKey } from "../data-search/calendar-search.utilities";

import { askedLinks, loadedKeys } from "./calendar-follow.constants";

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
    askedLinks.count += 1;
    askedLinks.link = { key, search };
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

  if (!options.isPreload) {
    loadedKeys.current = firstLink.key;
  }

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
  askedLinks.run = undefined;
}

// 🔏 Private Functions

/**
 * The link a navigation asked for since the count, when its reload key is not the one read; otherwise undefined.
 */
function findLaterLink(read: KeyedLink, count: number): KeyedLink | undefined {
  const { link } = askedLinks;

  return link === undefined ||
    askedLinks.count === count ||
    link.key === read.key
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
  const { abortController, read } = options;
  let link = first;
  let count = askedLinks.count;
  let outcome = await settleRead(read, link.search);

  for (
    let later = findLaterLink(link, count);
    later !== undefined && !abortController.signal.aborted;
    later = findLaterLink(link, count)
  ) {
    link = later;
    count = askedLinks.count;
    outcome = await settleRead(read, link.search);
  }

  return { link, outcome };
}

/**
 * Reads the link and says how it ended, so a failure can wait for the links asked for since.
 */
async function settleRead<TLoaded>(
  read: (search: LinkSearch) => Promise<TLoaded>,
  link: LinkSearch,
): Promise<ReadOutcome<TLoaded>> {
  try {
    return { isFailed: false, value: await read(link) };
  } catch (error) {
    return { error, isFailed: true };
  }
}
