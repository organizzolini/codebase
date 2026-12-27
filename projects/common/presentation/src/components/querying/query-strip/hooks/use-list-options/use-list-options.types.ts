import type { QueryFacetOptions } from "../../query-strip.types";

// 🏷️ Types

/** DOCT:use-list-options */
export interface UseListOptionsResult {
  toListOptions: <T>(
    items: readonly T[],
    index: number,
    onChange: (next: T[]) => void,
  ) => Pick<
    QueryFacetOptions,
    "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
  >;
}
