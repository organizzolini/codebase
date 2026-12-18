import { SHARED_TAIL } from "./use-query-menu-parent.constants";

import type { ParentContext } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { NodeRelation } from "../../../../../use-node-menu/use-node-menu.types";
import type { UseQueryMenuParentResult } from "./use-query-menu-parent.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the parent rows of a list: each branch's picks by relation, and a parent box's state and press.
 */
export function useQueryMenuParent(): UseQueryMenuParentResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listBranchRelations, toBoxState, toggleParentBox };
}

// 🔏 Private Functions

/**
 * Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
 */
function listBranchRelations(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, Record<NodeRelation, string[]>> {
  const relations = new Map<string, Record<NodeRelation, string[]>>();

  for (const node of items) {
    const children = node.children ?? [];

    if (children.length > 0) {
      const descendants = listOffered(children, canPick);

      relations.set(node.value, {
        children: listValues(children, (child) => canPick(child)),
        descendants: listValues(descendants, () => true),
        leaves: listValues(
          descendants,
          (below) => (below.children ?? []).length === 0,
        ),
      });

      for (const [value, nested] of listBranchRelations(children, canPick)) {
        relations.set(value, nested);
      }
    }
  }

  return relations;
}

/**
 * The rows beneath some, depth first, that are offered.
 */
function listOffered(
  nodes: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): CascaderNode[] {
  const found: CascaderNode[] = [];

  for (const node of nodes) {
    if (canPick(node)) {
      found.push(node);
    }

    found.push(...listOffered(node.children ?? [], canPick));
  }

  return found;
}

/**
 * The values of the rows that satisfy a test, a tag taken once.
 */
function listValues(
  nodes: readonly CascaderNode[],
  keep: (node: CascaderNode) => boolean,
): string[] {
  const values: string[] = [];

  for (const node of nodes) {
    if (keep(node)) {
      values.push(node.value);
    }
  }

  return uniqueByTag(values);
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

/**
 * The row values with a tag that sits beneath several parents taken once.
 */
function uniqueByTag(values: readonly string[]): string[] {
  const unique = new Map<string, string>();

  for (const value of values) {
    const tag = value.replace(SHARED_TAIL, "");

    unique.set(tag, unique.get(tag) ?? value);
  }

  return [...unique.values()];
}
