import {
  LONGEST_WAIT,
  LOOK_INTERVAL,
  READER_EVENTS,
} from "../../use-results.constants";

import type { UseHeldReadsResult } from "./use-held-reads.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Scrolls a heading back into view once the reads are done.
 */
export function useHeldReads(): UseHeldReadsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { scrollBackWhenRead };
}

// 🔏 Private Functions

/** Every drawing of a path key's heading. */
function findHeadings(kept: string): HTMLElement[] {
  const headings = document.querySelectorAll<HTMLElement>(
    "[data-heading-path]",
  );

  return [...headings].filter(
    (heading) => heading.dataset["headingPath"] === kept,
  );
}

/** Whether any level or page of rows is being read. */
function hasPendingRead(client: QueryClient): boolean {
  const reading = client.isFetching({
    predicate: ({ queryKey: [, kind] }) => kind === "levels" || kind === "rows",
  });

  return reading > 0;
}

/**
 * Brings a heading back into view once drawn, with no read pending, unless the
 * reader takes over first. Returns what calls it off.
 */
function scrollBackWhenRead(kept: string, client: QueryClient): () => void {
  const reader = new AbortController();
  const deadline = Date.now() + LONGEST_WAIT;
  // A timer, not a frame, which a page out of sight is not given.
  const timer = setInterval(look, LOOK_INTERVAL);

  /** Scrolls once the heading is settled, or the wait is up. */
  function look(): void {
    const headings = findHeadings(kept);
    // A slow page can look between one answer and the reads its headings ask,
    // when nothing is pending and the heading is not drawn yet.
    const isSettled = headings.length > 0 && !hasPendingRead(client);
    if (!isSettled && Date.now() < deadline) return;

    stop();
    for (const heading of headings) scrollToHeading(heading);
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

/** Shows a heading, scrolling little, and gives it lost focus. */
function scrollToHeading(heading: HTMLElement): void {
  heading.scrollIntoView({ block: "nearest" });
  if (document.activeElement === document.body) {
    heading.focus({ preventScroll: true });
  }
}
