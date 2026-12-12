import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import {
  toSortLevels,
  toUrlSorts,
} from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.schemas";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { useSelectStripScope } from "../../query-strip/use-select-strip-scope/use-select-strip-scope";

import { NO_FACETS, NO_SELECTION } from "./use-select-query.constants";

import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QueryParameters } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.types";
import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layouts/use-layout-parameters/layout-names.types";
import type { UseSelectStripScopeResult } from "../../query-strip/use-select-strip-scope/use-select-strip-scope.types";
import type { UseSelectQueryResult } from "./use-select-query.types";

// 🧩 Hook

/**
 * Reads the link's columns on the table and its metrics on the other layouts, and writes their changes.
 */
export function useSelectQuery(
  layout: LayoutName,
  facets: readonly FacetFieldsFragment[] = NO_FACETS,
): UseSelectQueryResult {
  const key = layout === "table" ? "select.columns" : "select.metrics";

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const scope = useSelectStripScope();
  const selection = useSearch({
    from: "/",
    select: (search) => search[key],
    structuralSharing: true,
  });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup
  const value = selection ?? NO_SELECTION;

  // 💪 Handlers
  const onChange: UseSelectQueryResult["onChange"] = (next) => {
    const chosen = next.length === 0 ? undefined : next;

    void navigate({
      replace: false,
      search: (previous) =>
        key === "select.columns"
          ? toColumnsSearch(previous, chosen, { fields, scope })
          : { ...previous, "select.metrics": chosen },
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault: value.length === 0, onChange, onReset, value };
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
  const sorts =
    previous.sort === undefined
      ? undefined
      : toUrlSorts(
          scope.dropHiddenSorts(
            toSortLevels(previous.sort),
            scope.getSelectedColumnIds(columns),
            fields,
          ),
        );

  return {
    ...previous,
    page: undefined,
    "select.columns": columns,
    sort: sorts?.length === 0 ? undefined : sorts,
  };
}
