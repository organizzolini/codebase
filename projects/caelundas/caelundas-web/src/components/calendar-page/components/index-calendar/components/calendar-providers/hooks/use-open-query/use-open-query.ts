import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";

import { keepOpenGroups } from "./open-groups.utilities";
import { EMPTY_OPEN } from "./use-open-query.constants";

import type { UseOpenQueryResult } from "./use-open-query.types";

// 🧩 Hook

/**
 * Reads the open groups from the link and writes them in place, so opening one neither fills the history nor scrolls the page.
 */
export function useOpenQuery(): UseOpenQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value = useSearch({
    from: "/",
    select: (search) => search.open ?? EMPTY_OPEN,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange = useCallback(
    (open: readonly string[]): void => {
      const kept = keepOpenGroups(open);

      void navigate({
        replace: true,
        resetScroll: false,
        // None open leaves the key out.
        search: (previous) => ({
          ...previous,
          open: kept.length === 0 ? undefined : kept,
        }),
      });
    },
    [navigate],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { onChange, value };
}
