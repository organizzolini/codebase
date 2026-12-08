// 🏷️ Types

import type {
  FoldableStrip,
  StripFold,
} from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

/**
 * The functions that fold the query strips.
 */
export interface UseQueryStripBaseResult {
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
   * Whether extras, a fold button or chips follow the strip's button.
   */
  isStripAttached: (
    folded: StripFold | undefined,
    chipsFollow: boolean,
    extras?: ReactNode,
  ) => boolean;
  /**
   * The fold a strip draws: its own while folded with a facet to fold.
   */
  toFoldedStrip: (
    fold: StripFold | undefined,
    count: number,
  ) => StripFold | undefined;
}
