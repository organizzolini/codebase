import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef as useReference } from "react";

import type { ViewSearch } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { UseViewQueryResult, ViewQuery } from "./use-view-query.types";

// 🧩 Hook

/**
 * Reads the link's filter, group and sort, writes a picked view's three in one entry, and opens a bare link on `opening`.
 */
export function useViewQuery(
  opening?: Readonly<ViewSearch>,
): UseViewQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value: ViewQuery = useSearch({
    from: "/",
    select: ({ filter, group, sort }) => ({ filter, group, sort }),
    structuralSharing: true,
  });
  const isDefault =
    value.filter === undefined &&
    value.group === undefined &&
    value.sort === undefined;
  const openedBare = useReference(isDefault);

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
  // The opening view takes the link's own entry, so Back leaves the page rather than returning to it.
  useEffect(() => {
    if (openedBare.current && isDefault && opening !== undefined) {
      openedBare.current = false;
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
    value:
      openedBare.current && isDefault && opening !== undefined
        ? opening
        : value,
  };
}
