import type { QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** Ordered strip models for the Skyfield toolbar. */
export interface UseSkyfieldStripsResult {
  /** Altitude, Longitude, Zoom, Focus, and Play strips. */
  strips: readonly QueryStripModel[];
}
