import { useMemo } from "react";

import { useFilterQuery } from "../../../../../../hooks/use-filter-query/use-filter-query";
import { DEFAULT_VIEW_ID } from "../../../../../view-strip/hooks/use-view-strip/views.constants";
import { EMPTY_EVENT_FILTER } from "../../../../components/event-filter-model/event-filter-tree.constants";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import type { ResolvedView } from "../../../../../view-strip/hooks/use-view-strip/views.types";
import type { EventFilterQuery } from "../../../../components/event-filter-model/event-filters.types";
import type {
  UseFilterScopeOptions,
  UseFilterScopeResult,
} from "./use-filter-scope.types";

// 🧩 Hook

/**
 * Gives the data's fields, all of them whatever the table's columns, and the filter being edited.
 */
export function useFilterScope(
  options: Readonly<UseFilterScopeOptions>,
): UseFilterScopeResult {
  const { effectiveFilter, facets, views } = options;

  // 🪝 Hooks
  const { createEventFilterFields } = useEventFilterFields();
  const { onChange, value: query } = useFilterQuery({
    effectiveFilter: effectiveFilter ?? getDefaultFilter(views),
  });

  // 🏗 Setup
  const fields = useMemo(
    () => createEventFilterFields(facets),
    [createEventFilterFields, facets],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, onChange, query };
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
