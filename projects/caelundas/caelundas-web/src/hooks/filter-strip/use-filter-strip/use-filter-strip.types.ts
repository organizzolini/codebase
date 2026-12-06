// 🏷️ Types

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { StripFold } from "../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { FilterRule } from "@codebase/presentation";
import type { ReactElement } from "react";

/**
 * What the filter strip draws.
 */
export interface FilterStripDerivation {
  /**
   * How many of the filter's rules are finished.
   */
  activeCount: number;
  /**
   * The fold in effect, or none.
   */
  folded: StripFold | undefined;
  /**
   * Whether chips follow the strip's head.
   */
  hasChipsAfter: boolean;
  /**
   * The names of the chips a fold hides.
   */
  names: string[];
}

/**
 * What the filter strip is drawn from.
 */
export interface FilterStripOptions {
  /**
   * The filter fields, by id and label.
   */
  fields: readonly { id: string; label: string }[];
  /**
   * How the strip folds, or none.
   */
  fold: StripFold | undefined;
  /**
   * Whether the window is a tablet or wider.
   */
  isTablet: boolean;
}

/**
 * How the filter strip draws.
 */
export interface UseFilterStripResult {
  /**
   * What the Filter list's Date item does, or none without a picker.
   */
  createDateOpener: (
    openPicker: (() => void) | null,
    setOpen: (open: boolean) => void,
  ) => (() => void) | undefined;
  /**
   * The chips drawn, the names a fold hides, the fold and whether chips follow.
   */
  deriveFilterStrip: (
    query: EventFilterQuery,
    options: Readonly<FilterStripOptions>,
  ) => FilterStripDerivation;
  /**
   * Whether a rule's chip stays drawn when the strip folds.
   */
  isRequiredFilterRule: (rule: Readonly<FilterRule>) => boolean;
  /**
   * The Filters button, squared on its right when chips join it.
   */
  renderFiltersButton: (activeCount: number, joined: boolean) => ReactElement;
}
