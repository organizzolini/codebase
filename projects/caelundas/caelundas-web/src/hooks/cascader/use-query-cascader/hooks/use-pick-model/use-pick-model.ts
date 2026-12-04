import { useMemo } from "react";

import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type {
  UsePickModelDependencies,
  UsePickModelResult,
} from "./use-pick-model.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds listBranchTargets, settleBranchPress, createPickModel.
 */
export function usePickModel(
  dependencies: Readonly<UsePickModelDependencies>,
): UsePickModelResult {
  // 🪝 Hooks
  const { findFullBranches, listPostOrder, settleFullBranches } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Each branch above rows that can be picked, with those rows: those.
     */
    const listBranchTargets = (
      items: readonly CascaderNode[],
      canPick: (node: CascaderNode) => boolean,
    ): Map<string, string[]> => {
      const branches = new Map<string, string[]>();
      const targets = new Map<string, string[]>();

      for (const node of listPostOrder(items)) {
        const below: string[] = [];

        for (const child of node.children ?? []) {
          below.push(...(targets.get(child.value) ?? []));
        }

        if (below.length > 0) {
          branches.set(node.value, below);
        }

        targets.set(
          node.value,
          below.length === 0 && canPick(node) ? [node.value] : below,
        );
      }

      return branches;
    };
    /**
     * The picks after a press on a branch's box.
     */
    const settleBranchPress = (
      settled: readonly string[],
      next: readonly string[],
      context: Readonly<{
        branches: ReadonlyMap<string, readonly string[]>;
        previous: readonly string[];
      }>,
    ): string[] => {
      const rows = next
        .filter((value) => !context.previous.includes(value))
        .flatMap((value) => context.branches.get(value) ?? []);

      return [
        ...new Set([
          ...settled.filter((value) => !context.branches.has(value)),
          ...rows,
        ]),
      ];
    };
    /**
     * How a multi-pick list settles picks.
     */
    const createPickModel = (
      items: readonly CascaderNode[],
      context: Readonly<{
        branchBoxes: boolean | undefined;
        canPick: (node: CascaderNode) => boolean;
        selection: PickModel["selectable"];
        value: readonly string[];
      }>,
    ): PickModel => {
      const branches =
        context.branchBoxes === true
          ? listBranchTargets(items, context.canPick)
          : new Map<string, string[]>();
      const isOffered = (node: CascaderNode): boolean =>
        branches.has(node.value) || context.canPick(node);
      const picked = [
        ...new Set([
          ...context.value,
          ...context.value.flatMap((value) => branches.get(value) ?? []),
        ]),
      ];
      const full = findFullBranches(items, picked, isOffered);
      const shown = [...picked, ...full];

      return {
        isOffered,
        selectable:
          context.branchBoxes === true ? isOffered : context.selection,
        settle: (next) =>
          settleBranchPress(
            settleFullBranches(next, full, { isOffered, items }),
            next,
            { branches, previous: shown },
          ),
        shown,
      };
    };

    return { createPickModel };
  }, [listPostOrder, findFullBranches, settleFullBranches]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
