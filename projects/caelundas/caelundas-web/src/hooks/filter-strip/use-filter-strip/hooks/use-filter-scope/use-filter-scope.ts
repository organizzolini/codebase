import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_VIEW_ID } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.constants";
import { useSelectStripScope } from "../../../../query-strip/use-select-strip-scope/use-select-strip-scope";
import { useFilterQuery } from "../../../../query/use-filter-query/use-filter-query";
import { useEventFilterFields } from "../../../use-event-filter-fields/use-event-filter-fields";

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "../../../../../components/querying/query-bar/components/view-strip/components/views/views.types";
import type {
  UseFilterScopeOptions,
  UseFilterScopeResult,
} from "./use-filter-scope.types";

// 🧩 Hook

/**
 * Gives the data's fields, those the layout offers, and the filter being edited.
 */
export function useFilterScope(
  options: Readonly<UseFilterScopeOptions>,
): UseFilterScopeResult {
  const { columns, effectiveFilter, facets, layout, views } = options;

  // 🪝 Hooks
  const { createEventFilterFields } = useEventFilterFields();
  const { getSelectedColumnIds, restrictFilterFields } = useSelectStripScope();
  const { onChange, value: query } = useFilterQuery({
    effectiveFilter: effectiveFilter ?? getDefaultFilter(views),
  });

  // 🏗 Setup
  const fields = useMemo(
    () => createEventFilterFields(facets),
    [createEventFilterFields, facets],
  );
  const offered = useMemo(
    () =>
      layout === "table"
        ? restrictFilterFields(fields, getSelectedColumnIds(columns))
        : fields,
    [columns, fields, getSelectedColumnIds, layout, restrictFilterFields],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { fields, offered, onChange, query };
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
