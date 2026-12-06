import {
  dropHiddenSorts,
  getSelectedColumnIds,
} from "../../../../../components/querying/query-bar/components/select-strip/select-strip-scope.utilities";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QueryParameters } from "../../use-query-params.types";

// 🌎 Public Functions

/**
 * The link after a column change: a column no longer shown keeps no sort, and the first page returns.
 */
export function toColumnsSearch(
  previous: Readonly<QueryParameters>,
  columns: readonly string[] | undefined,
  fields: readonly EventGroupField[],
): QueryParameters {
  return {
    ...previous,
    page: undefined,
    "select.columns": columns,
    sort: dropHiddenSorts(previous.sort, getSelectedColumnIds(columns), fields),
  };
}

/**
 * The link change for the metrics: none are the layout's defaults, so an empty list is dropped.
 */
export function toMetricsChange(
  metrics: readonly string[] | undefined,
): Partial<QueryParameters> {
  return { "select.metrics": metrics?.length === 0 ? undefined : metrics };
}
