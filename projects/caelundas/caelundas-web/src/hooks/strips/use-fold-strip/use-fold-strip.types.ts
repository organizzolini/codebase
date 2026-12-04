import type {
  FoldableStrip,
  StripFold,
} from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";

// 🏷️ Types

/**
 * Builds each strip's fold and the fold count's text.
 */
export interface UseFoldStripResult {
  /**
   * The fold of each strip from the folded strips the link lists.
   */
  createStripFolds: (
    folded: readonly FoldableStrip[],
    onChange: ((fold: string | undefined) => void) | undefined,
  ) => Record<FoldableStrip, StripFold | undefined>;
  /**
   * The count button's text: how many facets are folded away.
   */
  formatFoldCount: (count: number) => string;
  /**
   * The fold a strip draws: its own while folded.
   */
  toFoldedStrip: (
    fold: StripFold | undefined,
    count: number,
  ) => StripFold | undefined;
  // TODO: Declare what the hook returns.
}
