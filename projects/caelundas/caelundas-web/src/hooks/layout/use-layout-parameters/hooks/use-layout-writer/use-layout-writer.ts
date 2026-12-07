import { useNavigate } from "@tanstack/react-router";

import type { LayoutChange } from "../../use-layout-parameters.types";
import type { UseLayoutWriterResult } from "./use-layout-writer.types";

// 🧩 Hook

/**
 * Gives a writer of layout changes over the link as it was, the rest of the link staying.
 */
export function useLayoutWriter(): UseLayoutWriterResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const write = (change: Readonly<LayoutChange>, replace = false): void => {
    void navigate({ replace, search: mergeLayoutSearch(change) });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { write };
}

// 🔏 Private Functions

/**
 * A navigation's search updater: the link as it was, with a layout change written over it.
 */
function mergeLayoutSearch(
  change: Readonly<LayoutChange>,
): (previous: LayoutChange) => LayoutChange {
  return (previous) => ({ ...previous, ...change });
}
