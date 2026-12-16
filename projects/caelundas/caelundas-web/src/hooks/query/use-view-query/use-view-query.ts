import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";

import type { ViewSelection } from "../../../components/querying/query-bar/components/view-strip/view-strip.types";
import type { UseViewQueryResult, ViewQuery } from "./use-view-query.types";

// 🧩 Hook

/**
 * Reads the link's filter, group and sort, writes a picked view's three in one entry, and opens a link holding none on `opening`.
 */
export function useViewQuery(
  opening?: Readonly<ViewSelection>,
): UseViewQueryResult {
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

  const isDefault =
    value.filter === undefined &&
    value.group === undefined &&
    value.sort === undefined;

  // ♻️ Lifecycle
  // The opening view takes the link's own entry, so Back leaves the page rather than returning to it.
  useEffect(() => {
    if (isDefault && opening !== undefined) {
      void navigate({
        replace: true,
        search: (previous) => ({
          ...previous,
          filter: opening.filter,
          group: opening.group,
          sort: opening.sort,
        }),
      });
    }
  }, [isDefault, navigate, opening]);

  // 🎁 Result
  return {
    isDefault,
    onChange,
    onReset,
    value,
  };
}
