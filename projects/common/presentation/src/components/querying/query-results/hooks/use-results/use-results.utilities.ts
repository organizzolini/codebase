import {
  LONGEST_WAIT,
  LOOK_INTERVAL,
  READER_EVENTS,
} from "./use-results.constants";

import type { QueryResultsMemory } from "../../query-results.types";

// 🌎 Public Functions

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
