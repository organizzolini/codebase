import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import {
  toSortLevels,
  toUrlSorts,
} from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

import type { UseSortQueryResult } from "./use-sort-query.types";

// 🧩 Hook

/**
 * Reads the link's sort as levels of the API's input and writes its changes as a history entry of their own.
 */
export function useSortQuery(): UseSortQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const sort = useSearch({
    from: "/",
    select: (search) => search.sort,
    structuralSharing: true,
  });

  // 🏗 Setup
  const value = useMemo(() => toSortLevels(sort), [sort]);

  // 💪 Handlers
  const onChange: UseSortQueryResult["onChange"] = (next) => {
    const sorts = toUrlSorts(next);

    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        page: undefined,
        sort: sorts?.length === 0 ? undefined : sorts,
      }),
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault: value.length === 0, onChange, onReset, value };
}
