import { WIDE_QUERY } from "./use-wide-viewport.constants";

// 🌎 Public Functions

/**
 * Whether the page is tablet-wide; undefined without a page to measure, as on a server.
 */
export function readWideViewport(): boolean | undefined {
  return typeof globalThis.matchMedia === "function"
    ? globalThis.matchMedia(WIDE_QUERY).matches
    : undefined;
}

// 🔏 Private Functions
