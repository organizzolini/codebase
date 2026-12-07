import { useState } from "react";

import { toEventFilterInput } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../components/querying/query-bar/components/view-strip/components/views/views.constants";
import { useFilterQuery } from "../../query/use-filter-query/use-filter-query";
import { useEventFilterTree } from "../use-event-filter-tree/use-event-filter-tree";

import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type {
  UseFilterDraftOptions,
  UseFilterDraftResult,
} from "./use-filter-draft.types";

// 🧩 Hook

/**
 * Holds the filter tree edited, so only a link change replaces it, and writes an edit to the link when the compiled query changes.
 */
export function useFilterDraft(
  options: Readonly<UseFilterDraftOptions> = {},
): UseFilterDraftResult {
  const { effectiveFilter, views = [] } = options;

  // 🪝 Hooks
  const { isSameEventFilter } = useEventFilterTree();
  const { isDefault, onChange, value } = useFilterQuery({ effectiveFilter });
  const filter = isDefault ? undefined : value;
  const [query, setQuery] = useState(filter ?? getDefaultFilter(views));
  const [seenFilter, setSeenFilter] = useState(filter);

  // 🏗 Setup
  if (!isSameEventFilter(filter, seenFilter)) {
    setSeenFilter(filter);

    if (!isSameEventFilter(filter, query)) {
      setQuery(filter ?? getDefaultFilter(views));
    }
  }

  // 💪 Handlers
  const onQueryChange = (next: EventFilterQuery): void => {
    setQuery(next);

    if (
      JSON.stringify(toEventFilterInput(next)) !==
      JSON.stringify(toEventFilterInput(query))
    ) {
      onChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onQueryChange, query };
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
