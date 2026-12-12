import type { ViewFieldsFragment } from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * A view with its filter as the client's tree.
 */
export type ResolvedView = Omit<ViewFieldsFragment, "filter"> & {
  filter: EventFilterQuery;
};
