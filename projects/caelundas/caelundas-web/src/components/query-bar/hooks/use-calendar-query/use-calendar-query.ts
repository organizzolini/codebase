import { useNavigate, useSearch } from "@tanstack/react-router";

import { toCalendarQuery, toQueryString } from "../../query-string.utilities";

import type { UseCalendarQueryResult } from "./use-calendar-query.types";

// 🧩 Hook

/**
 * Reads the link as the shared strips' state and writes their changes: a new sort as a history entry, folding in place.
 */
export function useCalendarQuery(): UseCalendarQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const search = useSearch({
    from: "/",
    select: ({ fold, layout, sort }) => ({ fold, layout, sort }),
    structuralSharing: true,
  });

  // 🏗 Setup
  const { state: value } = toCalendarQuery(search, {
    layout: search.layout ?? "calendar-month",
  });

  // 💪 Handlers
  const onChange: UseCalendarQueryResult["onChange"] = (next) => {
    void navigate({
      replace: JSON.stringify(next.sorting) === JSON.stringify(value.sorting),
      search: (previous) => toQueryString({ state: next }, { previous }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onChange, value };
}
