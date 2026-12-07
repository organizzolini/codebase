import type { ViewFieldsFragment } from "../../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * A named filter set as the API answers it, its filter resolved against the data into the client's filter tree.
 */
export type ResolvedView = Omit<ViewFieldsFragment, "filter"> & {
  filter: EventFilterQuery;
};
