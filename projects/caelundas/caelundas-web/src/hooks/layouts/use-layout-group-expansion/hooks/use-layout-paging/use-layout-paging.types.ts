import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * The levels whose pages a layout reads through, and which are open.
 */
export interface UseLayoutPagingProperties extends Pick<
  UseGroupLevelsResult,
  "groups" | "loadMore" | "loadMoreEvents" | "pages"
> {
  /**
   * The ids of the open groups: only they are read on.
   */
  open: ReadonlySet<string>;
}
