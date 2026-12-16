import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../../../../../../hooks/use-filter-query/event-filters.constants";
import { useFilterQuery } from "../../../../../../../../hooks/use-filter-query/use-filter-query";
import { DEFAULT_VIEW_ID } from "../../../../../view-strip/view-strip.constants";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

import type { EventFilterQuery } from "../../../../../../../../hooks/use-filter-query/event-filters.types";
import type { ResolvedView } from "../../../../../view-strip/view-strip.types";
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
