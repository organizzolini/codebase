// 🏷️ Types

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  EventFilterField,
  EventFilterOption,
} from "../../../../../../../../hooks/use-filter-query/event-filters.types";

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
  describeTagOption: (option: EventFilterOption) => string | undefined;
}
