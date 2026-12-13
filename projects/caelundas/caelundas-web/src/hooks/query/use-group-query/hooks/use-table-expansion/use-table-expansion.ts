import { useEffect, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../../../query-data/use-group-levels/use-group-levels.constants";
import { expandDepth } from "../../../../query-data/use-group-levels/use-group-levels.utilities";

import type { UseTableExpansionProperties } from "./use-table-expansion.types";

// 🧩 Hook

/**
 * Answers each Expand all with one read of every level beneath the top, then opens the groups of the asked levels that read brought in, so they show open and reach the link.
 */
export function useTableExpansion(
  properties: Readonly<UseTableExpansionProperties>,
): void {
  const { expandAll, expansion, levelCount, open } = properties;

  // 🪝 Hooks
  // An Expand all made before this table mounted was answered by the one it replaced.
  const answered = useReference(expansion?.serial ?? 0);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (expansion === null || expansion.serial === answered.current) {
      return;
    }

    answered.current = expansion.serial;
    void expandAll(TOP_LEVEL, expandDepth(levelCount, TOP_LEVEL)).then(
      (ids) => {
        // The level of a group is its number of `/<n>:` segments less one.
        open(
          ids.filter((id) =>
            expansion.levels.includes((id.match(/\/\d+:/gu)?.length ?? 1) - 1),
          ),
        );
      },
    );
  }, [answered, expandAll, expansion, levelCount, open]);
}
