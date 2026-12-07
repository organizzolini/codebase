import { useNavigate, useSearch } from "@tanstack/react-router";
import { useMemo } from "react";

import {
  toSortLevels,
  toUrlSorts,
} from "../../../components/calendar/events-calendar/calendar-search.schemas";
import { useSearchChange } from "../../params/use-query-parameters/hooks/use-search-change/use-search-change";

import type { UseSortQueryResult } from "./use-sort-query.types";

// 🧩 Hook

/**
 * Reads the link's sort as levels of the API's input and writes its changes as a history entry of their own.
 */
export function useSortQuery(): UseSortQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();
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
      search: mergeSearch({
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
