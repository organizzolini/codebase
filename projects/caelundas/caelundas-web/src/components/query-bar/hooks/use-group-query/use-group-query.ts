import { useNavigate, useSearch } from "@tanstack/react-router";

import { NO_LEVELS } from "./event-groups.constants";

import type { QueryParameters } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { UseGroupQueryResult } from "./use-group-query.types";

// 🧩 Hook

/**
 * Reads the link's grouping and writes its changes; the filter is never touched.
 */
export function useGroupQuery(): UseGroupQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const group = useSearch({
    from: "/",
    select: (search) => search.group,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseGroupQueryResult["onChange"] = (next) => {
    void navigate({
      replace: false,
      // No grouping is the default.
      search: (previous): QueryParameters => ({
        ...previous,
        group: next.length === 0 ? undefined : next,
        page: undefined,
      }),
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: group === undefined,
    onChange,
    onReset,
    value: group ?? NO_LEVELS,
  };
}
