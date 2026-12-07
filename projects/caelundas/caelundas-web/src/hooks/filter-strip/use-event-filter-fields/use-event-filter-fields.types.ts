// 🏷️ Types

import type { EventFilterField } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { FilterOption } from "@codebase/presentation";

/**
 * The filter fields and how a tag option reads.
 */
export interface UseEventFilterFieldsResult {
  /**
   * The filter fields: one per tag root in the facets, then the derived ones.
   */
  createEventFilterFields: (
    facets: readonly FacetFieldsFragment[],
  ) => EventFilterField[];
  /**
   * What a tag option says beneath its name: its other parents, note and count.
   */
  describeTagOption: (option: FilterOption) => string | undefined;
}
