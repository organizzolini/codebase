import {
  findPageTotal,
  toReadKey,
} from "../../components/query-read/query-read.utilities";

import {
  LONGEST_WAIT,
  LOOK_INTERVAL,
  READER_EVENTS,
} from "./use-results.constants";

import type { QueryReadSettings } from "../../components/query-read/query-read.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/** The total of the top level or rows a query shows, from any page held. */
export function findHeldTotal(
  client: QueryClient,
  settings: Readonly<Pick<QueryReadSettings, "noun" | "value">>,
  /** By `toRequest`. */
  request: string,
): number | undefined {
  const { noun, value } = settings;
  const level = { page: 1, query: value, size: 0 };

  // Only the application knows whether a view groups the query; one of the two
  // is ever read.
  for (const kind of ["levels", "rows"] as const) {
    const total = findPageTotal(
      client,
      toReadKey({ kind, level, noun, path: [], request }),
    );

    if (total !== undefined) return total;
  }

  return undefined;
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

// 🔏 Private Functions

/** Whether any level or page of rows is being read. */
function hasPendingRead(client: QueryClient): boolean {
  const reading = client.isFetching({
    predicate: ({ queryKey: [, kind] }) => kind === "levels" || kind === "rows",
  });

  return reading > 0;
}

/** Shows a path key's heading, scrolling little, and gives it lost focus. */
function scrollToHeading(kept: string): void {
  const headings = document.querySelectorAll<HTMLElement>(
    "[data-heading-path]",
  );

  for (const heading of headings) {
    if (heading.dataset["headingPath"] === kept) {
      heading.scrollIntoView({ block: "nearest" });
      if (document.activeElement === document.body) {
        heading.focus({ preventScroll: true });
      }
    }
  }
}
