import { useMemo } from "react";

import type { BranchState } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type {
  UseCascaderAncestorsDependencies,
  UseCascaderAncestorsResult,
} from "./use-cascader-ancestors.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toState, findFullBranches, findCascaderItem, findAncestorValues.
 */
export function useCascaderAncestors(
  dependencies: Readonly<UseCascaderAncestorsDependencies>,
): UseCascaderAncestorsResult {
  // 🪝 Hooks
  const { coverOf, listPostOrder } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A node's state from what lies beneath it: ticked itself.
     */
    const toState = (facts: {
      covered: "covered" | "empty" | "uncovered";
      offered: boolean;
      own: boolean;
    }): BranchState => {
      if (facts.offered) {
        return facts.own || facts.covered === "covered" ? "full" : "open";
      }

      if (facts.covered === "empty") {
        return "none";
      }

      return facts.covered === "covered" ? "full" : "open";
    };
    /**
     * The branches shown ticked though their own value is not picked: those.
     */
    const findFullBranches = (
      items: readonly CascaderNode[],
      value: readonly string[],
      isOffered: (node: CascaderNode) => boolean,
    ): Set<string> => {
      const ticked = new Set(value);
      const full = new Set<string>();
      const states = new Map<string, BranchState>();

      for (const node of listPostOrder(items)) {
        const covered = coverOf(node, states);
        const own = ticked.has(node.value);
        const offered = isOffered(node);

        if (offered && !own && covered === "covered") {
          full.add(node.value);
        }

        states.set(node.value, toState({ covered, offered, own }));
      }

      return full;
    };
    /**
     * The row of a value, searched through every branch, or nothing.
     */
    const findCascaderItem = (
      items: readonly CascaderNode[],
      value: string,
    ): CascaderNode | undefined => {
      const pending = [...items].toReversed();

      for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
        if (item.value === value) {
          return item;
        }

        pending.push(...(item.children ?? []).toReversed());
      }

      return undefined;
    };
    /**
     * The values of the branches above each picked row, outermost first.
     */
    const findAncestorValues = (
      items: readonly CascaderNode[],
      picked: readonly string[],
    ): string[] => {
      const ancestors: string[] = [];
      const pending: { node: CascaderNode; path: readonly string[] }[] = [
        ...items,
      ]
        .toReversed()
        .map((node) => ({ node, path: [] }));

      for (
        let entry = pending.pop();
        entry !== undefined;
        entry = pending.pop()
      ) {
        if (picked.includes(entry.node.value)) {
          ancestors.push(...entry.path);
        }

        const path = [...entry.path, entry.node.value];

        for (const child of (entry.node.children ?? []).toReversed()) {
          pending.push({ node: child, path });
        }
      }

      return [...new Set(ancestors)];
    };

    return { findAncestorValues, findCascaderItem, findFullBranches };
  }, [listPostOrder, coverOf]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
