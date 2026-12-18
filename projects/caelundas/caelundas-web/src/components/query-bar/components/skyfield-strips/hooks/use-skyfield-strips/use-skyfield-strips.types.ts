import type { QueryStripModel } from "../../../query-strip/query-strip.types";

// 🏷️ Types

/** Ordered strip models for the Skyfield toolbar. */
export interface UseSkyfieldStripsResult {
  /** Points, Lines, Altitude, Longitude, and Zoom strips. */
  strips: readonly QueryStripModel[];
}
