import type { UseGroupLevelsResult } from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * The levels whose pages the timeline reads through, and which are open.
 */
export interface UseTimelinePagingProperties extends Pick<
  UseGroupLevelsResult,
  "groups" | "loadMore" | "loadMoreEvents" | "pages"
> {
  /**
   * The ids of the open groups: only they are read on.
   */
  open: ReadonlySet<string>;
}
