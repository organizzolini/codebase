import {
  toDefaultPageSize,
  toQueryInput,
} from "../../../query-bar/query-bar.utilities";
import {
  toLevelPage,
  toPathKey,
} from "../../../query-link/query-link.utilities";
import {
  toLevelAsked,
  toReadKeys,
} from "../../components/query-read/query-read.utilities";
import { toRequest } from "../../query-results.utilities";

import {
  LONGEST_WAIT,
  LOOK_INTERVAL,
  READER_EVENTS,
} from "./use-results.constants";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { QueryLevelPage } from "../../../query-link/query-link.types";
import type {
  QueryLevelAnswer,
  QueryReadCache,
  QueryResultsAhead,
  QueryResultsAheadOptions,
  QueryResultsMemory,
  QueryRowsAnswer,
} from "../../query-results.types";

// 🌎 Public Functions

/**
 * Reads ahead the first level or rows of a query, then what each open heading holds. Failed, late and excess reads are left out.
 */
export async function readResults<TRow>(
  options: Readonly<QueryResultsAheadOptions<TRow>>,
): Promise<QueryResultsAhead<TRow>> {
  const { depth, pageSizes, readLevel, readRows, value } =
    toBoundedReads(options);
  const defaultPageSize = toDefaultPageSize(pageSizes);
  const request = toRequest(toQueryInput(value));
  const ahead: QueryResultsAhead<TRow> = { levels: [], request, rows: [] };
  let paths: (readonly string[])[] = [[]];

  // A level at a time, in loops, keeps the call stacks shallow.
  for (let reached = 0; paths.length > 0; reached += 1) {
    const isHeadings = reached < depth;
    const levels: QueryLevelPage[] = [];
    const reads: Promise<QueryLevelAnswer | QueryRowsAnswer<TRow>>[] = [];

    for (const path of paths) {
      const level = toLevelPage(value, path, defaultPageSize);
      levels.push(level);
      reads.push((isHeadings ? readLevel : readRows)(level.query, path));
    }

    const outcomes = await Promise.allSettled(reads);
    paths = keepAnswers(ahead, outcomes, {
      isHeadings,
      levels,
      paths,
      request,
      value,
    });
  }

  return ahead;
}

/**
 * Brings a heading back into view once no read is pending, unless the reader
 * takes over first. The returned function calls it off.
 */
export function scrollBackWhenRead<TRow>(
  kept: string,
  results: QueryResultsMemory<TRow>,
): () => void {
  const reader = new AbortController();
  const deadline = Date.now() + LONGEST_WAIT;
  // A timer, not a frame, which a page out of sight is not given. Headings
  // drawn by one answer have asked their own by the next look.
  const timer = setInterval(look, LOOK_INTERVAL);

  /** Scrolls once nothing is pending, or the wait is up. */
  function look(): void {
    if (hasPendingRead(results) && Date.now() < deadline) return;

    stop();
    scrollToHeading(kept);
  }

  /** Calls the scroll off, leaving no timer or listener. */
  function stop(): void {
    clearInterval(timer);
    reader.abort();
  }

  // Heard only from now on, so the press that resized is not among them.
  for (const type of READER_EVENTS) {
    addEventListener(type, stop, {
      capture: true,
      passive: true,
      signal: reader.signal,
    });
  }

  return stop;
}

/** A cache holding answers already read, as if each read had settled. */
export function toReadCache<TAnswer>(
  answers: readonly (readonly [string, TAnswer])[],
): QueryReadCache<TAnswer> {
  const cache: QueryReadCache<TAnswer> = new Map();

  for (const [key, data] of answers) {
    cache.set(key, { data, promise: Promise.resolve(data) });
  }

  return cache;
}

// 🔏 Private Functions

/** Whether any read asked has yet to be answered. */
function hasPendingRead<TRow>(results: QueryResultsMemory<TRow>): boolean {
  // Loops rather than callbacks keep the call stacks shallow.
  for (const { data } of [
    ...results.levels.values(),
    ...results.rows.values(),
  ]) {
    if (data === undefined) return true;
  }

  return false;
}

/** Puts the answers in `ahead`, and returns the paths their open headings lead to. */
function keepAnswers<TRow>(
  ahead: QueryResultsAhead<TRow>,
  outcomes: readonly PromiseSettledResult<
    QueryLevelAnswer | QueryRowsAnswer<TRow>
  >[],
  asked: Readonly<{
    isHeadings: boolean;
    levels: readonly QueryLevelPage[];
    paths: readonly (readonly string[])[];
    request: string;
    value: QueryState;
  }>,
): (readonly string[])[] {
  const { isHeadings, levels, paths, request, value } = asked;
  const opened: (readonly string[])[] = [];

  // A failed read is left out: the page asks it again, and says why.
  for (const [index, outcome] of outcomes.entries()) {
    const level = levels[index];
    const path = paths[index] ?? [];

    if (outcome.status === "rejected" || level === undefined) continue;

    const answer = outcome.value;
    const { key } = toReadKeys(
      toLevelAsked(level, { isHeadings, path, request }),
    );

    if ("rows" in answer) {
      ahead.rows.push([key, answer]);
      continue;
    }

    ahead.levels.push([key, answer]);

    for (const { filter } of answer.headings) {
      const child = [...path, filter];
      if (value.open?.[toPathKey(child)] !== undefined) opened.push(child);
    }
  }

  return opened;
}

/** Scrolls no further than it takes to show the heading of a path key. */
function scrollToHeading(kept: string): void {
  const headings = document.querySelectorAll<HTMLElement>(
    "[data-heading-path]",
  );

  for (const heading of headings) {
    if (heading.dataset["headingPath"] === kept) {
      heading.scrollIntoView({ block: "nearest" });
    }
  }
}

/** The options, their reads refused past the most allowed or once time is up. */
function toBoundedReads<TRow>(
  options: Readonly<QueryResultsAheadOptions<TRow>>,
): Readonly<QueryResultsAheadOptions<TRow>> {
  const { maximumReads, readLevel, readRows, timeLimit } = options;
  let readsLeft = maximumReads ?? Number.POSITIVE_INFINITY;
  const deadline = Date.now() + (timeLimit ?? Number.POSITIVE_INFINITY);

  /** One read, if the bounds still allow it. */
  async function bound<TAnswer>(
    read: () => Promise<TAnswer>,
  ): Promise<TAnswer> {
    const wait = deadline - Date.now();

    if (readsLeft <= 0 || wait <= 0) throw new Error("Left to the page.");

    readsLeft -= 1;

    if (timeLimit === undefined) return read();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(reject, wait, new Error("Left to the page."));
    });

    try {
      // The race handles a read that fails after it is over.
      return await Promise.race([read(), late]);
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    ...options,
    readLevel: async (query, path) => bound(async () => readLevel(query, path)),
    readRows: async (query, path) => bound(async () => readRows(query, path)),
  };
}
