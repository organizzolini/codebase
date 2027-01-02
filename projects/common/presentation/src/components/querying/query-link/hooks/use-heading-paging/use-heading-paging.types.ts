import type { QueryNavigationOptions } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";

// 🏷️ Types

/** What the hook pages a heading of. */
export interface UseHeadingPagingProperties {
  /** Rows per page while the query names none. */
  defaultPageSize: number;
  /** Drawn headings' path keys, by their facet's path key. */
  drawn: ReadonlyMap<string, readonly string[]>;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  /** Told a heading's path key before its size changes, to keep it in view. */
  onResize: (pathKey: string) => void;
  /** The slugs of the headings opened to reach this facet. */
  path: readonly string[];
  value: QueryState;
}

/** What pages one heading. */
export interface UseHeadingPagingResult {
  /** Turns the heading to another page or size. */
  paginate: (pagination: NonNullable<QueryState["pagination"]>) => void;
}
