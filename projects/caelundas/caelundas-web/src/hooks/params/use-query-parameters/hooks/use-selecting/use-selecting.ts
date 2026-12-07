import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import {
  toSortLevels,
  toUrlSorts,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.utilities";
import { useSelectStripScope } from "../../../../query-strip/use-select-strip-scope/use-select-strip-scope";
import { useSearchChange } from "../use-search-change/use-search-change";

import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { UseSelectStripScopeResult } from "../../../../query-strip/use-select-strip-scope/use-select-strip-scope.types";
import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseSelectingResult } from "./use-selecting.types";

// 🧩 Hook

/**
 * Reads the selected columns and metrics from the link and writes their changes.
 */
export function useSelecting(
  facets: readonly FacetFieldsFragment[] = [],
): UseSelectingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();
  const scope = useSelectStripScope();
  const columns = useSearch({
    from: "/",
    select: (search) => search["select.columns"],
    structuralSharing: true,
  });
  const metrics = useSearch({
    from: "/",
    select: (search) => search["select.metrics"],
    structuralSharing: true,
  });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns,
    handleColumnsChange: (next) => {
      void navigate({
        replace: false,
        search: (previous) =>
          toColumnsSearch(previous, next, { fields, scope }),
      });
    },
    handleMetricsChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toMetricsChange(next)),
      });
    },
    metrics,
  };
}

// 🔏 Private Functions

/**
 * The link after a column change: a column no longer shown keeps no sort, and the first page returns.
 */
function toColumnsSearch(
  previous: Readonly<QueryParameters>,
  columns: readonly string[] | undefined,
  context: Readonly<{
    fields: readonly EventGroupField[];
    scope: UseSelectStripScopeResult;
  }>,
): QueryParameters {
  const { fields, scope } = context;

  return {
    ...previous,
    page: undefined,
    "select.columns": columns,
    sort:
      previous.sort === undefined
        ? undefined
        : toUrlSorts(
            scope.dropHiddenSorts(
              toSortLevels(previous.sort),
              scope.getSelectedColumnIds(columns),
              fields,
            ),
          ),
  };
}

/**
 * The link change for the metrics: none are the layout's defaults, so an empty list is dropped.
 */
function toMetricsChange(
  metrics: readonly string[] | undefined,
): Partial<QueryParameters> {
  return { "select.metrics": metrics?.length === 0 ? undefined : metrics };
}
