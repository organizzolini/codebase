import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { mergeSearch } from "../../use-query-params.utilities";

import { toColumnsSearch, toMetricsChange } from "./use-selecting.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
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
        search: (previous) => toColumnsSearch(previous, next, fields),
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
