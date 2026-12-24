import type { ParentContext } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { UseQueryMenuParentResult } from "./use-query-menu-parent.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the parent rows of a list: the picks beneath each branch, and a parent box's state and press.
 */
export function useQueryMenuParent(): UseQueryMenuParentResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listBranchLeaves, toBoxState, toggleParentBox };
}

// 🔏 Private Functions

/**
 * Each branch's offered rows with none beneath them.
 */
function listBranchLeaves(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, string[]> {
  const branches = new Map<string, string[]>();

  for (const node of items) {
    const children = node.children ?? [];

    if (children.length > 0) {
      branches.set(node.value, listLeaves(children, canPick));

      for (const [value, leaves] of listBranchLeaves(children, canPick)) {
        branches.set(value, leaves);
      }
    }
  }

  return branches;
}

/**
 * The offered rows beneath some that have none beneath them, depth first.
 */
function listLeaves(
  nodes: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): string[] {
  const found: string[] = [];

  for (const node of nodes) {
    const children = node.children ?? [];

    if (children.length > 0) {
      found.push(...listLeaves(children, canPick));
    } else if (canPick(node)) {
      found.push(node.value);
    }
  }

  return found;
}

/**
 * A parent's box state: ticked when the parent is itself picked, else empty; the tags beneath show on the count.
 */
function toBoxState(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): "checked" | "empty" {
  return context.canPick(node) && context.value.includes(node.value)
    ? "checked"
    : "empty";
}

/**
 * The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes nothing.
 */
function toggleParentBox(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): string[] {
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
}
