import { useEffect, useRef as useReference } from "react";

import { useExpansionWatch } from "./hooks/use-expansion-watch/use-expansion-watch";

import type { UseScrollExpandedToTopResult } from "./use-scroll-expanded-to-top.types";

// 🧩 Hook

/**
 * Scrolls a branch to the top of its list when it opens, so its first children show.
 */
export function useScrollExpandedToTop(): UseScrollExpandedToTopResult {
  // 🪝 Hooks
  const { watchExpansion } = useExpansionWatch();

  const reference = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const root = reference.current;

    return root === null ? () => {} : watchExpansion(root);
  }, [reference, watchExpansion]);

  // 🎁 Result
  return { reference };
}
