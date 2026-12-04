import type { EventFilterQuery } from "../../../filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * A named filter set, with tags resolved against the data.
 */
export interface ResolvedView {
  description: string;
  filter: EventFilterQuery;
  id: string;
  name: string;
}
