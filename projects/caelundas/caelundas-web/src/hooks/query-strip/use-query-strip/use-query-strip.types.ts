// 🏷️ Types

import type {
  FoldableStrip,
  StripFold,
} from "../../../components/controls/query-strip/query-strip.types";

/**
 * The functions that fold the query strips.
 */
export interface UseQueryStripResult {
  /**
   * The fold of each strip from the folded strips the link lists.
   */
  createStripFolds: (
    folded: readonly FoldableStrip[],
    onChange: ((folded: readonly FoldableStrip[]) => void) | undefined,
  ) => Record<FoldableStrip, StripFold | undefined>;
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
