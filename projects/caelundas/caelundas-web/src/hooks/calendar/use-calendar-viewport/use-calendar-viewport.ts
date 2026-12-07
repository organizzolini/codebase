import { WIDE_QUERY } from "../../../components/calendar/events-calendar/components/calendar-viewport/calendar-viewport.constants";

import type { UseCalendarViewportResult } from "./use-calendar-viewport.types";

// 🧩 Hook

/**
 * Gives the calendar viewport functions.
 */
export function useCalendarViewport(): UseCalendarViewportResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isWideViewport, subscribeToViewport };
}

// 🔏 Private Functions

/**
 * Whether the page is at least as wide as a tablet, read synchronously so the
 * first render already knows, rather than a frame later.
 */
function isWideViewport(): boolean {
  return globalThis.matchMedia(WIDE_QUERY).matches;
}

/**
 * Watches a media query, returning how to stop.
 */
function subscribeToQuery(query: string, onChange: () => void): () => void {
  const list = globalThis.matchMedia(query);

  list.addEventListener("change", onChange);

  return () => {
    list.removeEventListener("change", onChange);
  };
}

/**
 * Calls back whenever the page crosses the tablet width, and returns how to
 * stop, in the shape `useSyncExternalStore` subscribes with.
 */
function subscribeToViewport(onChange: () => void): () => void {
  return subscribeToQuery(WIDE_QUERY, onChange);
}
