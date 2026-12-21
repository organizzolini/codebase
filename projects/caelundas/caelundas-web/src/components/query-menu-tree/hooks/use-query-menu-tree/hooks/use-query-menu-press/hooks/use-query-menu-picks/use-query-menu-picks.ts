import {
  PLAIN_ACTION,
  PLAIN_FOLDER,
} from "../../../../use-query-menu-tree.constants";

import type {
  BranchState,
  PickModel,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuPicksResult } from "./use-query-menu-picks.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how a multi-pick list settles picks: a branch box stands for its rows.
 */
export function useQueryMenuPicks(): UseQueryMenuPicksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createPickModel, findFullBranches, settleFullBranches };
}

// 🔏 Private Functions

/** Collects direct child targets from the accumulated target map. */
function collectChildTargets(
  node: CascaderNode,
  targets: ReadonlyMap<string, string[]>,
): string[] {
  const below: string[] = [];

  for (const child of node.children ?? []) {
    below.push(...(targets.get(child.value) ?? []));
  }

  return below;
}

/**
 * Whether the rows directly beneath a node that can be ticked are all ticked, some are not, or none can be.
 */
function coverOf(
  node: CascaderNode,
  states: ReadonlyMap<string, BranchState>,
): "covered" | "empty" | "uncovered" {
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
}

/**
 * How a multi-pick list settles picks: branch boxes pick or clear their rows and show their state; a pick reads as all its rows.
 */
function createPickModel(
  items: readonly CascaderNode[],
  context: Readonly<{
    branchBoxes: boolean | undefined;
    canPick: (node: CascaderNode) => boolean;
    selection: PickModel["selectable"];
    value: readonly string[];
  }>,
): PickModel {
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
    selectable: context.branchBoxes === true ? isOffered : context.selection,
    settle: (next) =>
      settleBranchPress(
        settleFullBranches(next, full, { isOffered, items }),
        next,
        {
          branches,
          previous: shown,
        },
      ),
    shown,
  };
}

/**
 * The branches shown ticked though their own value is not picked: those with every row beneath them that can be offered ticked.
 */
function findFullBranches(
  items: readonly CascaderNode[],
  value: readonly string[],
  isOffered: (node: CascaderNode) => boolean,
): Set<string> {
  const ticked = new Set(value);
  const full = new Set<string>();
  const states = new Map<string, BranchState>();

  for (const node of listPostOrder(items)) {
    const covered = coverOf(node, states);
    const own = ticked.has(node.value);
    const offered = isOffered(node);

    if (
      offered &&
      !own &&
      covered === "covered" &&
      node.radio !== true &&
      !isBranchBoxExcluded(node).structural
    ) {
      full.add(node.value);
    }

    states.set(node.value, toState({ covered, offered, own }));
  }

  return full;
}

/** Whether a node is a plain folder, radio branch, or action row excluded from branch boxes. */
function isBranchBoxExcluded(node: CascaderNode): {
  action: boolean;
  structural: boolean;
} {
  const action = PLAIN_ACTION.safeParse(node.data).data?.action === true;
  const folder = PLAIN_FOLDER.safeParse(node.data).data?.folder === true;

  return { action, structural: folder || node.radio === true };
}

/**
 * Each branch above rows that can be picked, with those rows: those that can be picked and hold none that can be themselves.
 */
function listBranchTargets(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, string[]> {
  const branches = new Map<string, string[]>();
  const targets = new Map<string, string[]>();

  for (const node of listPostOrder(items)) {
    const flags = isBranchBoxExcluded(node);
    const below = collectChildTargets(node, targets);

    if (below.length > 0 && !flags.structural) {
      branches.set(node.value, below);
    }

    targets.set(
      node.value,
      resolveNodeTargets({ below, canPick, flags, node }),
    );
  }

  return branches;
}

/**
 * Every node of the trees, each after the nodes beneath it.
 */
function listPostOrder(items: readonly CascaderNode[]): CascaderNode[] {
  const ordered: CascaderNode[] = [];
  const stack = items.map((node) => ({ node, visited: false })).toReversed();

  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const children = entry.node.children ?? [];

    if (entry.visited || children.length === 0) {
      ordered.push(entry.node);
    } else {
      stack.push({ node: entry.node, visited: true });

      for (const child of children.toReversed()) {
        stack.push({ node: child, visited: false });
      }
    }
  }

  return ordered;
}

/** Resolves the selectable targets propagated upward from a single node. */
function resolveNodeTargets(
  context: Readonly<{
    below: string[];
    canPick: (node: CascaderNode) => boolean;
    flags: Readonly<{ action: boolean; structural: boolean }>;
    node: CascaderNode;
  }>,
): string[] {
  if (context.flags.action || context.flags.structural) {
    return [];
  }

  return context.below.length === 0 && context.canPick(context.node)
    ? [context.node.value]
    : context.below;
}

/**
 * The picks after a press on a branch's box: its rows picked or cleared, never its own value.
 */
function settleBranchPress(
  settled: readonly string[],
  next: readonly string[],
  context: Readonly<{
    branches: ReadonlyMap<string, readonly string[]>;
    previous: readonly string[];
  }>,
): string[] {
  const rows = next
    .filter((value) => !context.previous.includes(value))
    .flatMap((value) => context.branches.get(value) ?? []);

  return [
    ...new Set([
      ...settled.filter((value) => !context.branches.has(value)),
      ...rows,
    ]),
  ];
}

/**
 * The values to keep after a change: full branches go back out, and a cleared one takes its rows.
 */
function settleFullBranches(
  next: readonly string[],
  full: ReadonlySet<string>,
  context: Readonly<{
    isOffered: (node: CascaderNode) => boolean;
    items: readonly CascaderNode[];
  }>,
): string[] {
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
}

/**
 * A node's state from what lies beneath it: ticked itself, or covered by its rows.
 */
function toState(facts: {
  covered: "covered" | "empty" | "uncovered";
  offered: boolean;
  own: boolean;
}): BranchState {
  if (facts.offered) {
    return facts.own || facts.covered === "covered" ? "full" : "open";
  }

  if (facts.covered === "empty") {
    return "none";
  }

  return facts.covered === "covered" ? "full" : "open";
}
