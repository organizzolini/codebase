import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { useSearchChange } from "../use-search-change/use-search-change";

import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseUnofferedRewriteResult } from "./use-unoffered-rewrite.types";

// 🧩 Hook

/**
 * Rewrites a link that names a tag a menu leaves out, without it and in place.
 */
export function useUnofferedRewrite(
  unoffered: Partial<QueryParameters> | undefined,
): UseUnofferedRewriteResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { mergeSearch } = useSearchChange();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (unoffered !== undefined) {
      void navigate({ replace: true, search: mergeSearch(unoffered) });
    }
  }, [mergeSearch, navigate, unoffered]);

  // 🎁 Result
  return {};
}
