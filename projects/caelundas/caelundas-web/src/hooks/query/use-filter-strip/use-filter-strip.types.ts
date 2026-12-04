import type { StripFold } from "../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type { FilterRule, flattenFilterRules } from "@codebase/presentation";
import type { ReactElement } from "react";

// 🏷️ Types

/**
 * Derives the filter strip and renders its buttons.
 */
export interface UseFilterStripResult {
  /**
   * What the Filter list's Date item does: closes the list.
   */
  createDateOpener: (
    openPicker: (() => void) | null,
    setOpen: (open: boolean) => void,
  ) => (() => void) | undefined;
  /**
   * The chips drawn, the names a fold hides, the fold in effect.
   */
  deriveFilterStrip: (
    query: Parameters<typeof flattenFilterRules>[0],
    options: {
      activeCount: number;
      fields: readonly { id: string; label: string }[];
      fold: StripFold | undefined;
      isTablet: boolean;
    },
  ) => {
    folded: StripFold | undefined;
    hasChipsAfter: boolean;
    names: string[];
  };
  /**
   * Whether chips follow the strip's head: every active one drawn.
   */
  hasChipsAfterHead: (
    isFolded: boolean,
    activeCount: number,
    drawn: readonly FilterRule[],
  ) => boolean;
  /**
   * Whether a rule's chip stays drawn when the strip folds.
   */
  isRequiredFilterRule: (rule: Readonly<FilterRule>) => boolean;
  /**
   * The names of the chips a fold hides.
   */
  listFoldedFilterNames: (
    rules: readonly FilterRule[],
    fields: readonly { id: string; label: string }[],
  ) => string[];
  /**
   * The Filters button, squared on its right when chips join it.
   */
  renderFiltersButton: (activeCount: number, joined: boolean) => ReactElement;
  /**
   * The folded strip's count button, joined to the date facet.
   */
  renderFoldButton: (
    folded: StripFold | undefined,
    names: readonly string[],
    hasChipsAfter: boolean,
  ) => null | ReactElement;
  // TODO: Declare what the hook returns.
}
