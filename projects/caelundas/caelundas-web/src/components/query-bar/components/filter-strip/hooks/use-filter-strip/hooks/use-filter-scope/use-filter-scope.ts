import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../use-filter-query/event-filters.constants";
import { useFilterQuery } from "../../../use-filter-query/use-filter-query";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";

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
  const { effectiveFilter, facets } = options;

  // 🪝 Hooks
  const { createEventFilterFields } = useEventFilterFields();
  const { onChange, value: query } = useFilterQuery({
    effectiveFilter: effectiveFilter ?? EMPTY_EVENT_FILTER,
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
