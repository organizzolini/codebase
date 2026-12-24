// 🏷️ Types

import type { StripFold } from "../../components/query-strip/query-strip.types";

/**
 * The functions that fold the query strips.
 */
export interface UseQueryStripResult {
  /**
   * The count button's text, singular for one facet.
   */
  formatFoldCount: (count: number) => string;
  /**
   * Whether a fold button or facets follow the strip's opener.
   */
  isStripAttached: (
    folded: StripFold | undefined,
    facetsFollow: boolean,
  ) => boolean;
  /**
   * The fold a strip draws: its own while folded with a facet to fold.
   */
  toFoldedStrip: (
    fold: StripFold | undefined,
    count: number,
  ) => StripFold | undefined;
}
