import { useNavigate } from "@tanstack/react-router";

import { mergeSearch } from "../../use-query-params.utilities";

import { toViewChange } from "./use-viewing.utilities";

import type { UseViewingResult } from "./use-viewing.types";

// 🧩 Hook

/**
 * Writes a picked view's filter, group and sort to the link in one history entry.
 */
export function useViewing(): UseViewingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleViewSelect: (selection) => {
      void navigate({
        replace: false,
        search: mergeSearch(toViewChange(selection)),
      });
    },
  };
}
