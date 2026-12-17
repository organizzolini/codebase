import type { SortDirection } from "../../../../../../../../../../graphql/generated/operations";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/** One handler per action; a missing one disables it. */
export interface QueryFacetEllipsisCapabilities {
  /**
   * Shown only with a handler: the layout has group rows.
   */
  onCollapseAll?: (() => void) | undefined;
  /**
   * Shown only with a handler: the layout has group rows.
   */
  onExpandAll?: (() => void) | undefined;
  onFold?: (() => void) | undefined;
  onMoveLeft?: (() => void) | undefined;
  onMoveRight?: (() => void) | undefined;
  /**
   * Keeps this facet and removes the strip's others.
   */
  onOnly?: (() => void) | undefined;
  onRemove?: (() => void) | undefined;
  /**
   * Shown only with a handler: the strip has a direction.
   */
  onReverse?: (() => void) | undefined;
  /**
   * The direction Reverse turns to, which names the option.
   */
  reverseTo?: SortDirection | undefined;
}

/** One option of a facet's ellipsis menu. */
export interface QueryFacetEllipsisOptionModel {
  disabled: boolean;
  Icon: LucideIcon;
  key: string;
  label: string;
  onSelect: (() => void) | undefined;
}

/** The options a facet's ellipsis menu lists, in order. */
export interface UseQueryFacetEllipsisResult {
  options: readonly QueryFacetEllipsisOptionModel[];
}
