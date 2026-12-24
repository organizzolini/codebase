// 🏷️ Types

import type { FacetFieldsFragment } from "../../../../../../../../graphql/generated/operations";
import type {
  EventFilterField,
  EventFilterOption,
} from "../../../use-filter-query/event-filters.types";

/**
 * The filter fields and how a tag option reads.
 */
export interface UseEventFilterFieldsResult {
  /**
   * The filter fields: one per tag field in the facets, then the derived ones.
   */
  createEventFilterFields: (
    facets: readonly FacetFieldsFragment[],
  ) => EventFilterField[];
  /**
   * What a tag option says beneath its name: its note and count.
   */
  describeTagOption: (option: EventFilterOption) => string | undefined;
}
