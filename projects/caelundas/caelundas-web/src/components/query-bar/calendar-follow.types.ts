// 🏷️ Types

/**
 * The links asked for and the run in progress.
 */
export interface AskedLinks {
  /**
   * How many times a navigation has asked for a link.
   */
  count: number;
  /**
   * The link the latest navigation asked for.
   */
  link: KeyedLink | undefined;
  /**
   * The read running, aborted for a link with another key.
   */
  reading: ReadingLink | undefined;
  /**
   * The loader run in progress, if any; only that run clears it.
   */
  run: object | undefined;
}

/**
 * What a loader run needs besides the link it starts with.
 */
export interface FollowOptions<TLoaded> {
  /**
   * The router's own, aborted when the run's result is wanted no more.
   */
  abortController: AbortController;
  /**
   * Whether the run is a preload, which follows only a real navigation.
   */
  isPreload: boolean;
  /**
   * Reads one link, and rejects once the signal is aborted.
   */
  read: (search: LinkSearch, signal: AbortSignal) => Promise<TLoaded>;
}

/**
 * A link and its reload key.
 */
export interface KeyedLink {
  /**
   * What the route reloads for.
   */
  key: string;
  search: LinkSearch;
}

/**
 * The search of a link, as the router reads it.
 */
export type LinkSearch = Readonly<Record<string, unknown>>;

/**
 * A read in progress, and what aborts it.
 */
export interface ReadingLink {
  controller: AbortController;
  key: string;
}

/**
 * How a read ended, and whether a later link dropped it.
 */
export type ReadOutcome<TLoaded> = (
  | { error: unknown; isFailed: true }
  | { isFailed: false; value: TLoaded }
) & { isDropped: boolean };
