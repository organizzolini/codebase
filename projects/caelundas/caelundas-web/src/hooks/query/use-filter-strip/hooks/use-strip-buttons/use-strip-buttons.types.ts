import type { StripFold } from "../../../../../components/calendar-query/calendar-group-strip/components/strip-fold-button/strip-fold-button.types";
import type { ReactElement } from "react";

// 🏷️ Types

/**
 * Renders the fold and filters buttons of the strip.
 */
export interface UseStripButtonsResult {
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
