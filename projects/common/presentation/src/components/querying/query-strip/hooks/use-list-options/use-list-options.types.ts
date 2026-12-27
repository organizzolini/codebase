import type { QueryFacetOptions } from "../../query-strip.types";

// 🏷️ Types

/** The maker of an item's handlers. */
export interface UseListOptionsResult {
  toListOptions: <T>(
    items: readonly T[],
    index: number,
    onChange: (next: T[]) => void,
  ) => QueryFacetOptions;
}
