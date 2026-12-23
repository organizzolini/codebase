import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import {
  mergeDormantGroups,
  pickOfferedGroups,
} from "./event-group-layouts.utilities";

import type { QueryParameters } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type {
  UseGroupQueryOptions,
  UseGroupQueryResult,
} from "./use-group-query.types";

// 🧩 Hook

/**
 * Reads the link's grouping and writes its changes; the filter is never touched.
 */
export function useGroupQuery(
  options: Readonly<UseGroupQueryOptions> = {},
): UseGroupQueryResult {
  const { layout } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const group = useSearch({
    from: "/",
    select: (search) => search.group,
    structuralSharing: true,
  });
  const levels = useMemo(
    () =>
      layout === undefined
        ? (group ?? [])
        : pickOfferedGroups(group ?? [], layout),
    [group, layout],
  );

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseGroupQueryResult["onChange"] = (next) => {
    void navigate({
      replace: false,
      search: (previous): QueryParameters => {
        const written =
          layout === undefined
            ? next
            : mergeDormantGroups(next, previous.group ?? [], layout);

        // No grouping is the default.
        return {
          ...previous,
          group: written.length === 0 ? undefined : written,
          page: undefined,
        };
      },
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: levels.length === 0,
    onChange,
    onReset,
    value: levels,
  };
}
