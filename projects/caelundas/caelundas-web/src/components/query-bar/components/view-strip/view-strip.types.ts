import type { ViewFieldsFragment } from "../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../filter-strip/hooks/use-filter-query/event-filters.types";
import type { ViewSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

// 🏷️ Types

/**
 * A view with its filter as the client's tree.
 */
export type ResolvedView = Omit<ViewFieldsFragment, "filter"> & {
  filter: EventFilterQuery;
};

/**
 * One view in the View menu and its link parameters.
 */
export interface ViewLink {
  description: string;
  /** The lucide slug that leads the name. */
  icon: string;
  id: string;
  name: string;
  search: ViewSearch;
}
