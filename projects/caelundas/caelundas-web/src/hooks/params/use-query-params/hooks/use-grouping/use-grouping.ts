import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import { toGroupingSearch } from "./use-grouping.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type {
  UseGroupingOptions,
  UseGroupingResult,
} from "./use-grouping.types";

// 🧩 Hook

/**
 * Reads the link's grouping and writes its changes, mirroring the tags a level picks as filter rules in the same entry.
 */
export function useGrouping(
  facets: readonly FacetFieldsFragment[] = [],
  options: Readonly<UseGroupingOptions> = {},
): UseGroupingResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER } = options;
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const group = useSearch({
    from: "/",
    select: (search) => search.group,
    structuralSharing: true,
  });
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    grouping: group ?? [],
    handleGroupingChange: (next) => {
      void navigate({
        replace: false,
        search: (previous) =>
          toGroupingSearch(previous, next, { effectiveFilter, fields }),
      });
    },
    isDefault: group === undefined,
  };
}
