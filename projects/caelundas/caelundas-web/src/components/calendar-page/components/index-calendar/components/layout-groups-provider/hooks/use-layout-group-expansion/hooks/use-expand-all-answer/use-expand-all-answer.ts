import { useEffect, useEffectEvent, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { useExpandDepth } from "../use-expand-depth/use-expand-depth";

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
  const { expandDepth } = useExpandDepth();
  // An Expand all made before this table mounted was answered by the one it replaced.
  const answered = useReference(expansion?.serial ?? 0);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Kept aside, so only another Expand all, or a Collapse all, starts or stops a read.
  const read = useEffectEvent((signal: AbortSignal): void => {
    if (expansion === null || expansion.serial === answered.current) {
      return;
    }

    // A layout that reads no groups has every one it draws registered, and open already.
    if (levelCount === 0 || expansion.levels.length === 0) {
      answered.current = expansion.serial;

      return;
    }

    void expandAll(expandDepth(levelCount, TOP_LEVEL), signal).then((ids) => {
      if (signal.aborted) {
        return;
      }

      answered.current = expansion.serial;
      // The level of a group is its number of `/<n>:` segments less one.
      open(
        ids.filter((id) =>
          expansion.levels.includes((id.match(/\/\d+:/gu)?.length ?? 1) - 1),
        ),
      );
    });
  });

  useEffect(() => {
    const controller = new AbortController();
    read(controller.signal);

    return () => {
      controller.abort();
    };
  }, [expansion?.serial, expansion?.levels.length]);

  // 🎁 Result
  return {};
}
