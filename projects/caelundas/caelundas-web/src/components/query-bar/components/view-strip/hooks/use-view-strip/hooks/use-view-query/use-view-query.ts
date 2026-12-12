import { useNavigate, useSearch } from "@tanstack/react-router";

import type { UseViewQueryResult, ViewQuery } from "./use-view-query.types";

// 🧩 Hook

/**
 * Reads the link's filter, group and sort and writes a picked view's three in one history entry, from the first page.
 */
export function useViewQuery(): UseViewQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value: ViewQuery = useSearch({
    from: "/",
    select: ({ filter, group, sort }) => ({ filter, group, sort }),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseViewQueryResult["onChange"] = ({
    filter,
    group,
    sort,
  }) => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        filter,
        group,
        page: undefined,
        sort,
      }),
    });
  };
  const onReset = (): void => {
    void navigate({
      replace: false,
      search: (previous) => ({
        ...previous,
        filter: undefined,
        group: undefined,
        page: undefined,
        sort: undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault:
      value.filter === undefined &&
      value.group === undefined &&
      value.sort === undefined,
    onChange,
    onReset,
    value,
  };
}
