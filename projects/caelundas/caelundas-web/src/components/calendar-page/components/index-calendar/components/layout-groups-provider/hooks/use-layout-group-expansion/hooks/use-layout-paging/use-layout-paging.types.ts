import type { UseGroupFacetsResult } from "../../../use-group-facets/use-group-facets.types";

// 🏷️ Types

/**
 * The facets whose pages a layout reads through, and which are open.
 */
export interface UseLayoutPagingProperties extends Pick<
  UseGroupFacetsResult,
  "failed" | "groups" | "loadMore" | "loadMoreEvents" | "pages"
> {
  /**
   * The ids of the open groups: only they are read on.
   */
  open: ReadonlySet<string>;
}

/**
 * What useLayoutPaging returns.
 */
export interface UseLayoutPagingResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
