import { useNavigate, useSearch } from "@tanstack/react-router";

import {
  parseFoldedStrips,
  toFoldSearch,
} from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

import type { UseFoldQueryResult } from "./use-fold-query.types";

// 🧩 Hook

/**
 * Reads the folded strips from the link and writes them in place, so folding does not fill the history.
 */
export function useFoldQuery(): UseFoldQueryResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const value = useSearch({
    from: "/",
    select: (search) => parseFoldedStrips(search.fold),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers
  const onChange: UseFoldQueryResult["onChange"] = (strips) => {
    void navigate({
      replace: true,
      // None folded leaves the key out.
      search: (previous) => ({ ...previous, fold: toFoldSearch(strips) }),
    });
  };
  const onReset = (): void => {
    onChange([]);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault: value.length === 0, onChange, onReset, value };
}
