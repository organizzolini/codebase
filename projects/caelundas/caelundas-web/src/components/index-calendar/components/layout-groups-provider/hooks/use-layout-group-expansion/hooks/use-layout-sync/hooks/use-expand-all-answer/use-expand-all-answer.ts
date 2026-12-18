import { useEffect, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { expandDepth } from "../../../../../use-group-levels/use-group-levels.utilities";

import type {
  UseExpandAllAnswerProperties,
  UseExpandAllAnswerResult,
} from "./use-expand-all-answer.types";

// 🧩 Hook

/**
 * Answers each Expand all with one read of every level beneath the top, then opens the groups of the asked levels.
 */
export function useExpandAllAnswer(
  properties: Readonly<UseExpandAllAnswerProperties>,
): UseExpandAllAnswerResult {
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

    // A layout that reads no groups has every one it draws registered, and open already.
    if (levelCount === 0) {
      return;
    }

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

  // 🎁 Result
  return {};
}
