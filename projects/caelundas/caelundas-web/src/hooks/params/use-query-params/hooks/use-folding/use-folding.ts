import { useNavigate, useSearch } from "@tanstack/react-router";

import { mergeSearch } from "../../use-query-params.utilities";

import { toFoldChange } from "./use-folding.utilities";

import type { UseFoldingResult } from "./use-folding.types";

// 🧩 Hook

/**
 * Reads the folded strips from the link and writes them in place, so folding does not fill the history.
 */
export function useFolding(): UseFoldingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const fold = useSearch({ from: "/", select: (search) => search.fold });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    fold,
    handleFoldChange: (next) => {
      void navigate({ replace: true, search: mergeSearch(toFoldChange(next)) });
    },
  };
}
