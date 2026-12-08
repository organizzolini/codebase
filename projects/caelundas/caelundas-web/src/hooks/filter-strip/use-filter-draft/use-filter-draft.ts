import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../components/querying/query-bar/components/view-strip/components/views/views.constants";
import { useFilterQuery } from "../../query/use-filter-query/use-filter-query";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type {
  UseFilterDraftOptions,
  UseFilterDraftResult,
} from "./use-filter-draft.types";

// 🧩 Hook

/**
 * Gives the filter tree edited, which the link catches up with once its rules are finished, falling back on the default view's filter.
 */
export function useFilterDraft(
  options: Readonly<UseFilterDraftOptions> = {},
): UseFilterDraftResult {
  const { effectiveFilter, views = [] } = options;

  // 🪝 Hooks
  const { onChange, value } = useFilterQuery({
    effectiveFilter: effectiveFilter ?? getDefaultFilter(views),
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { onQueryChange: onChange, query: value };
}

// 🔏 Private Functions

/**
 * The filter of the default view, or none when the data has no such view.
 */
function getDefaultFilter(views: readonly ResolvedView[]): EventFilterQuery {
  return (
    views.find((view) => view.id === DEFAULT_VIEW_ID)?.filter ??
    EMPTY_EVENT_FILTER
  );
}
