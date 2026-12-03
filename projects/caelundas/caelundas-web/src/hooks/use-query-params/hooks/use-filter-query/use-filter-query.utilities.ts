import { EMPTY_EVENT_FILTER } from "../../../../components/query-bar/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../components/query-bar/view-strip/components/views/views.constants";

import type { EventFilterQuery } from "../../../../components/query-bar/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../components/query-bar/view-strip/components/views/views.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The filter of the default view, or none when the data has no such
 * view.
 */
export function getDefaultFilter(
  views: readonly ResolvedView[],
): EventFilterQuery {
  return (
    views.find((view) => view.id === DEFAULT_VIEW_ID)?.filter ??
    EMPTY_EVENT_FILTER
  );
}
