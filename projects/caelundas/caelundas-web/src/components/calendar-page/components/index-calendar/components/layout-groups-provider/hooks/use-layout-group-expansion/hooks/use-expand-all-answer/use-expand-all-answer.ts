import { useEffect, useEffectEvent, useRef as useReference } from "react";

import { TOP_FACET } from "../../../use-group-facets/hooks/use-group-facet-store/calendar-group-tree.constants";
import { useExpandDepth } from "../use-expand-depth/use-expand-depth";

import type {
  UseExpandAllAnswerProperties,
  UseExpandAllAnswerResult,
} from "./use-expand-all-answer.types";

// 🧩 Hook

/**
 * Answers each Expand all with one read of every facet beneath the top, then opens the groups of the asked facets.
 */
export function useExpandAllAnswer(
  properties: Readonly<UseExpandAllAnswerProperties>,
): UseExpandAllAnswerResult {
  const { expandAll, expansion, facetCount, open } = properties;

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
    if (facetCount === 0 || expansion.levels.length === 0) {
      answered.current = expansion.serial;

      return;
    }

    void expandAll(expandDepth(facetCount, TOP_FACET), signal).then((ids) => {
      if (signal.aborted) {
        return;
      }

      answered.current = expansion.serial;
      // The facet of a group is its number of `/<n>:` segments less one.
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
