import type { QueryState } from "../../../../components/query-language/query-language.types";
import type { Refusal } from "../../use-open-paths.types";

// 🏷️ Types

/** The open headings' changes. */
export interface UseOpenFacetsResult {
  collapseFacet: (value: QueryState, level: number) => QueryState;
  expandFacet: (value: QueryState, keys: readonly string[]) => QueryState;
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
      /** Drawn headings' path keys, by their facet's path key. */
      drawn: ReadonlyMap<string, readonly string[]>;
      pagination: { page: number; size: number };
    },
  ) => QueryState;
}
