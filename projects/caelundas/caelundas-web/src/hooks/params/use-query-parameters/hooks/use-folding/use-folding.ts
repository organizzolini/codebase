import { useNavigate, useSearch } from "@tanstack/react-router";

import { useSearchChange } from "../use-search-change/use-search-change";

import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseFoldingResult } from "./use-folding.types";

// 🧩 Hook

/**
 * Reads the folded strips from the link and writes them in place, so folding does not fill the history.
 */
export function useFolding(): UseFoldingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();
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

// 🔏 Private Functions

/**
 * The link change for the folded strips: none folded leaves the key out.
 */
function toFoldChange(fold: string | undefined): Partial<QueryParameters> {
  return { fold: fold === "" ? undefined : fold };
}
