import {
  toDefaultPageSize,
  toQueryInput,
} from "../../../query-bar/query-bar.utilities";
import {
  toLevelPage,
  toPathKey,
} from "../../../query-link/query-link.utilities";
import { toReadKey } from "../../components/query-read/query-read.utilities";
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
  QueryReadContext,
  QueryResultsAhead,
  QueryResultsAheadOptions,
  QueryRowsAnswer,
} from "../../query-results.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads ahead the first level or rows of a query, then what each open heading holds. Failed, late and excess reads are left out.
 */
export async function readResults<TRow>(
  options: Readonly<QueryResultsAheadOptions<TRow>>,
): Promise<QueryResultsAhead<TRow>> {
  const { depth, noun, pageSizes, readLevel, readRows, value } =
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
      // Bounding gives each read the signal of its own time limit instead.
      reads.push(
        (isHeadings ? readLevel : readRows)(
          level.query,
          path,
          new AbortController(),
        ),
      );
    }

    const outcomes = await Promise.allSettled(reads);
    paths = keepAnswers(ahead, outcomes, {
      isHeadings,
      levels,
      noun,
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
export function scrollBackWhenRead(
  kept: string,
  client: QueryClient,
): () => void {
  const reader = new AbortController();
  const deadline = Date.now() + LONGEST_WAIT;
  // A timer, not a frame, which a page out of sight is not given. Headings
  // drawn by one answer have asked their own by the next look.
  const timer = setInterval(look, LOOK_INTERVAL);

  /** Scrolls once nothing is pending, or the wait is up. */
  function look(): void {
    if (hasPendingRead(client) && Date.now() < deadline) return;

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

/** Puts the answers read ahead into the client, under those it already has. */
export function writeAhead<TRow>(
  client: QueryClient,
  ahead: Readonly<QueryResultsAhead<TRow>> | undefined,
): void {
  for (const [key, answer] of [
    ...(ahead?.levels ?? []),
    ...(ahead?.rows ?? []),
  ]) {
    if (client.getQueryData(key) === undefined) {
      client.setQueryData(key, answer);
    }
  }
}

// 🔏 Private Functions

/** Whether any level or page of rows is being read. */
function hasPendingRead(client: QueryClient): boolean {
  const reading = client.isFetching({
    predicate: ({ queryKey: [, kind] }) => kind === "levels" || kind === "rows",
  });

  return reading > 0;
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
    noun: string;
    paths: readonly (readonly string[])[];
    request: string;
    value: QueryState;
  }>,
): (readonly string[])[] {
  const { isHeadings, levels, noun, paths, request, value } = asked;
  const opened: (readonly string[])[] = [];

  // A failed read is left out: the page asks it again, and says why.
  for (const [index, outcome] of outcomes.entries()) {
    const level = levels[index];
    const path = paths[index] ?? [];

    if (outcome.status === "rejected" || level === undefined) continue;

    const answer = outcome.value;
    const key = toReadKey({
      kind: isHeadings ? "levels" : "rows",
      level,
      noun,
      path,
      request,
    });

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
    read: (context: QueryReadContext) => Promise<TAnswer>,
  ): Promise<TAnswer> {
    const wait = deadline - Date.now();

    if (readsLeft <= 0 || wait <= 0) throw new Error("Left to the page.");

    readsLeft -= 1;

    if (timeLimit === undefined) return read(new AbortController());

    const signal = AbortSignal.timeout(wait);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(reject, wait, new Error("Left to the page."));
    });

    try {
      // The race handles a read that fails after it is over.
      return await Promise.race([read({ signal }), late]);
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    ...options,
    readLevel: async (query, path) =>
      bound(async (context) => readLevel(query, path, context)),
    readRows: async (query, path) =>
      bound(async (context) => readRows(query, path, context)),
  };
}
