import type { EventFacet } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventFilterValue } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseTagTreeResult } from "../../../../../../tags/use-tag-tree/use-tag-tree.types";
import type {
  FilterOption,
  FilterValueDisplayContext,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/** What the hook takes from the tag tree. */
export interface UseTagRenderDependencies {
  describeAlsoUnder: UseTagTreeResult["describeAlsoUnder"];
}

/**
 * Describes and renders the tag values a filter offers.
 */
export interface UseTagRenderResult {
  /**
   * What a tag option says beneath its name.
   */
  describeTagOption: (option: FilterOption) => string | undefined;
  /**
   * Whether every tag beneath a root ends in a number.
   */
  isNumericFacet: (facet: EventFacet) => boolean;
  /**
   * What a tag rule's chip shows: one tag with its icon.
   */
  renderTagValue: (
    context: FilterValueDisplayContext<EventFilterValue>,
  ) => ReactNode;
  // TODO: Declare what the hook returns.
}
