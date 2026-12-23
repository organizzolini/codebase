import { toColumns, toQueryDefaults } from "../../numbers-page.utilities";

import {
  LONGEST_WAIT,
  LOOK_INTERVAL,
  READER_EVENTS,
} from "./use-results.constants";

import type { NumbersCatalog, Results } from "../../numbers-page.types";
import type { UseResultsResult } from "./use-results.types";
import type { QueryState } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * Brings a heading back into view once no read is pending, unless the reader
 * takes over first. The returned function calls it off.
 */
export function scrollBackWhenRead(kept: string, results: Results): () => void {
  const reader = new AbortController();
  const deadline = Date.now() + LONGEST_WAIT;
  // A timer, not a frame, which a page out of sight is not given. Headings
  // drawn by one answer have asked their own by the next look.
  const timer = setInterval(() => {
    if (hasPendingRead(results) && Date.now() < deadline) return;

    stop();
    scrollToHeading(kept);
  }, LOOK_INTERVAL);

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

/** The query drawn and read, its defaults filled in, and its columns. */
export function toShown(
  catalog: NumbersCatalog,
  value: QueryState,
): Pick<UseResultsResult, "columns" | "defaults" | "shown"> {
  const defaults = toQueryDefaults(catalog, value);
  const shown = {
    ...value,
    selecting: value.selecting ?? defaults.selecting,
    sorting: value.sorting ?? defaults.sorting,
  };

  return { columns: toColumns(catalog, shown.selecting), defaults, shown };
}

// 🔏 Private Functions

/** Whether any read asked has yet to be answered. */
function hasPendingRead(results: Results): boolean {
  // Loops rather than callbacks keep the call stacks shallow.
  for (const { data } of [
    ...results.levels.values(),
    ...results.numbers.values(),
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
