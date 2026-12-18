import type { QueryStripModel } from "../../../query-strip/query-strip.types";

// 🏷️ Types

/** Ordered strip models for the Skyfield toolbar. */
export interface UseSkyfieldStripsResult {
  /** Altitude, Longitude, Zoom, Focus, and Play strips. */
  strips: readonly QueryStripModel[];
}
