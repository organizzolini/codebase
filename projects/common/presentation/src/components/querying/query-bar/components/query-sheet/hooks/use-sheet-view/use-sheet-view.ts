import { useState } from "react";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QuerySheetOpened, QuerySheetView } from "../../query-sheet.types";
import type { UseSheetViewResult } from "./use-sheet-view.types";

// 🧩 Hook

/**
 * Keeps what the sheet shows, ending the editing of an "or" once no rule carries it.
 */
export function useSheetView(
  { filtering }: QueryState,
  /** The entry shown until the sheet is turned. */
  opened?: QuerySheetOpened,
): UseSheetViewResult {
  // 🪝 Hooks
  const [own, setOwn] = useState<QuerySheetView>();
  /** The "or" seen carried: its query may arrive later. */
  const [carried, setCarried] = useState<string>();

  // 🏗 Setup
  const view: QuerySheetView | undefined =
    opened === undefined ? own : { entry: opened.entry, menu: "list" };
  const either = view && view.menu !== "list" ? view.either : undefined;
  let isCarried = false;

  for (const rule of filtering?.rules ?? []) {
    isCarried ||= either !== undefined && rule.either === either;
  }

  // 💪 Handlers
  const setView: UseSheetViewResult["setView"] = (next) => {
    opened?.onClose?.();
    setOwn(next);
  };

  // ♻️ Lifecycle
  // Set while drawing, so that nothing is drawn of an "or" that has gone.
  if (isCarried && carried !== either) {
    setCarried(either);
  } else if (!isCarried && either !== undefined && carried === either) {
    setCarried(undefined);
    setOwn({ menu: "filter" });
  }

  // 🎁 Result
  return { either, setView, view };
}
