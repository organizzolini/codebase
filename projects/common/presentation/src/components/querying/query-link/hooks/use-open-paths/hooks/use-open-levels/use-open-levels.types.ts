import type { QueryState } from "../../../../../query-bar/query-bar.types";
import type { Refusal } from "../../use-open-paths.types";

// 🏷️ Types

/** The open headings' changes. */
export interface UseOpenLevelsResult {
  collapseLevel: (value: QueryState, level: number) => QueryState;
  expandLevel: (value: QueryState, keys: readonly string[]) => QueryState;
  listDrawn: (
    drawn: ReadonlyMap<string, readonly string[]>,
    level: number,
  ) => string[];
  toRefusal: (
    text: string | undefined,
    next: QueryState,
    last: Refusal | undefined,
  ) => Refusal | undefined;
  withHeadingPagination: (
    value: QueryState,
    path: readonly string[],
    change: {
      /** Rows per page while the query names none. */
      defaultPageSize: number;
      /** Drawn headings' path keys, by their level's path key. */
      drawn: ReadonlyMap<string, readonly string[]>;
      pagination: { page: number; size: number };
    },
  ) => QueryState;
}
