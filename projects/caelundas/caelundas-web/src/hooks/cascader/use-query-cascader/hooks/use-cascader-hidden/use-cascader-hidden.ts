import { useMemo } from "react";

import type {
  UseCascaderHiddenDependencies,
  UseCascaderHiddenResult,
} from "./use-cascader-hidden.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds settleFullBranches, resolveSelectable, resolveExpansion, listOpenBranches, keepHiddenValues.
 */
export function useCascaderHidden(
  dependencies: Readonly<UseCascaderHiddenDependencies>,
): UseCascaderHiddenResult {
  // 🪝 Hooks
  const { listPostOrder, toExpansion } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The values to keep after a change: full branches go back out.
     */
    const settleFullBranches = (
      next: readonly string[],
      full: ReadonlySet<string>,
      context: Readonly<{
        isOffered: (node: CascaderNode) => boolean;
        items: readonly CascaderNode[];
      }>,
    ): string[] => {
      const kept = new Set(next);
      const cleared = new Set<string>();

      for (const node of listPostOrder(context.items)) {
        // A full branch that is gone while every row it holds stays was itself cleared.
        const below = listPostOrder(node.children ?? []);
        const wasCleared =
          full.has(node.value) &&
          !kept.has(node.value) &&
          below.every((row) => !context.isOffered(row) || kept.has(row.value));

        for (const row of wasCleared ? below : []) {
          cleared.add(row.value);
        }
      }

      return next.filter((value) => !full.has(value) && !cleared.has(value));
    };
    /**
     * Which rows can be picked: the ones named.
     */
    const resolveSelectable = (
      cascade: boolean,
      selectable: ((node: CascaderNode) => boolean) | undefined,
    ): "any" | "leaf" | ((node: CascaderNode) => boolean) => {
      if (selectable !== undefined) {
        return selectable;
      }

      return cascade ? "any" : "leaf";
    };
    /**
     * The expansion props: always controlled by the owner's state.
     */
    const resolveExpansion = (
      mode: "columns" | "drill" | "tree",
      context: Readonly<{
        current: readonly string[];
        defaultExpanded: readonly string[] | undefined;
        expanded: readonly string[] | undefined;
        onExpandedChange: ((expanded: string[]) => void) | undefined;
        update: (expanded: string[]) => void;
      }>,
    ): ReturnType<typeof toExpansion> => {
      return mode === "tree"
        ? { expanded: [...context.current], onExpandedChange: context.update }
        : toExpansion(
            context.defaultExpanded,
            context.expanded,
            context.onExpandedChange,
          );
    };
    /**
     * The branches open before any press: those the owner holds.
     */
    const listOpenBranches = (
      expanded: readonly string[] | undefined,
      defaultExpanded: readonly string[] | undefined,
    ): string[] => {
      return [...(expanded ?? defaultExpanded ?? [])];
    };
    /**
     * The values after a change.
     */
    const keepHiddenValues = (
      next: readonly string[],
      previous: readonly string[],
      items: readonly CascaderNode[],
    ): string[] => {
      const offered = new Set<string>();
      const pending = [...items];

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        offered.add(item.value);
        pending.push(...(item.children ?? []));
      }

      return [...next, ...previous.filter((value) => !offered.has(value))];
    };

    return {
      keepHiddenValues,
      listOpenBranches,
      resolveExpansion,
      resolveSelectable,
      settleFullBranches,
    };
  }, [listPostOrder, toExpansion]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
