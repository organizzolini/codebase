import { useMemo } from "react";

import type { BranchState } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderCoverResult } from "./use-cascader-cover.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds listDrawnRows, findLeftTarget, coverOf.
 */
export function useCascaderCover(): UseCascaderCoverResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The tree's drawn rows, each with its parent.
     */
    const listDrawnRows = (
      items: readonly CascaderNode[],
      expanded: readonly string[],
    ): { branch: boolean; parent: string | undefined; value: string }[] => {
      const rows: {
        branch: boolean;
        parent: string | undefined;
        value: string;
      }[] = [];
      const pending: { node: CascaderNode; parent: string | undefined }[] = [
        ...items,
      ]
        .toReversed()
        .map((node) => ({ node, parent: undefined }));

      for (
        let entry = pending.pop();
        entry !== undefined;
        entry = pending.pop()
      ) {
        rows.push({
          branch: (entry.node.children ?? []).length > 0,
          parent: entry.parent,
          value: entry.node.value,
        });

        if (expanded.includes(entry.node.value)) {
          for (const child of (entry.node.children ?? []).toReversed()) {
            pending.push({ node: child, parent: entry.node.value });
          }
        }
      }

      return rows;
    };
    /**
     * What Left does on a row: close it when open.
     */
    const findLeftTarget = (
      items: readonly CascaderNode[],
      expanded: readonly string[],
      position: number,
    ): undefined | { parent: string; steps: number } => {
      const rows = listDrawnRows(items, expanded);
      const focused = rows[position];

      if (focused?.branch === true && expanded.includes(focused.value)) {
        return { parent: focused.value, steps: 0 };
      }

      const parent = focused?.parent;

      return parent === undefined
        ? undefined
        : {
            parent,
            steps: position - rows.findIndex((entry) => entry.value === parent),
          };
    };
    /**
     * Whether the rows directly beneath a node.
     */
    const coverOf = (
      node: CascaderNode,
      states: ReadonlyMap<string, BranchState>,
    ): "covered" | "empty" | "uncovered" => {
      let applicable = 0;
      let satisfied = 0;

      for (const child of node.children ?? []) {
        const state = states.get(child.value) ?? "none";

        applicable += state === "none" ? 0 : 1;
        satisfied += state === "full" ? 1 : 0;
      }

      if (applicable === 0) {
        return "empty";
      }

      return applicable === satisfied ? "covered" : "uncovered";
    };

    return { coverOf, findLeftTarget };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
