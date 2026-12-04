import { createElement, useMemo } from "react";

import { COUNT_BADGE_CLASS_NAME } from "../../../../../components/calendar-query/branch-split-button/branch-split-button.constants";
import { useSplitLevel } from "../../../use-split-level/use-split-level";

import type { ParentContext } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseParentCountResult } from "./use-parent-count.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Holds toggleParentBox, toBoxState, toCountBadge.
 */
export function useParentCount(): UseParentCountResult {
  // 🪝 Hooks
  const { toCountText } = useSplitLevel();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The picks after a press on a parent's box.
     */
    const toggleParentBox = (
      node: CascaderNode,
      context: Readonly<ParentContext>,
    ): string[] => {
      if (!context.canPick(node)) {
        return [...context.value];
      }

      if (context.value.includes(node.value)) {
        // A list of one row is never emptied by its own box.
        return node.radio === true
          ? [...context.value]
          : context.value.filter((row) => row !== node.value);
      }

      return [...context.value, node.value];
    };
    /**
     * A parent's box state: ticked when the parent is itself picked.
     */
    const toBoxState = (
      node: CascaderNode,
      context: Readonly<ParentContext>,
    ): "checked" | "empty" => {
      return context.canPick(node) && context.value.includes(node.value)
        ? "checked"
        : "empty";
    };
    /**
     * The chip right of a parent counting leaves picked over all.
     */
    const toCountBadge = (picked: number, total: number): ReactNode => {
      const text = toCountText(picked, total);

      return text === undefined
        ? null
        : createElement(
            "span",
            {
              "aria-label": `${text} picked beneath`,
              className: COUNT_BADGE_CLASS_NAME,
              "data-slot": "branch-count",
            },
            text,
          );
    };

    return { toBoxState, toCountBadge, toggleParentBox };
  }, [toCountText]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
