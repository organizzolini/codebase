import { createElement } from "react";

import { NodeMenu } from "../../../../../../../components/controls/node-menu/node-menu";
import { ParentBox } from "../../../../../../../components/controls/query-cascader/components/parent-box/parent-box";
import { SHARED_TAIL } from "../../../../../../../components/controls/query-cascader/query-cascader.constants";
import { useNodeMenu } from "../../../../../../controls/use-node-menu/use-node-menu";

import type { NodeRelation } from "../../../../../../../components/controls/node-menu/node-menu.types";
import type {
  ParentContext,
  PickModel,
} from "../../../../../../../components/controls/query-cascader/query-cascader.types";
import type { UseQueryCascaderParentResult } from "./use-query-cascader-parent.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the parent rows of a list: a box at each head, and a count and menu at each branch.
 */
export function useQueryCascaderParent(): UseQueryCascaderParentResult {
  // 🪝 Hooks
  const { countPicked, toCountBadge, toggleNodeValues, toNodeStates } =
    useNodeMenu();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The rows with each branch's picked count at the right and, given a verb, an ellipsis menu adding its tags.
   */
  function toNodeMenuItems(
    items: readonly CascaderNode[],
    context: Readonly<{
      onValueChange: (value: string[]) => void;
      relations: ReadonlyMap<
        string,
        Readonly<Record<NodeRelation, readonly string[]>>
      >;
      relationSelection?:
        | undefined
        | {
            onValueChange: (value: string[]) => void;
            value: readonly string[];
          };
      value: readonly string[];
      verb: string | undefined;
    }>,
  ): CascaderNode[] {
    const rows: CascaderNode[] = [];
    const selection = context.relationSelection ?? context;

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const node of items) {
      const relation = context.relations.get(node.value);

      if (relation === undefined) {
        rows.push(node);
      } else {
        rows.push({
          ...node,
          children: toNodeMenuItems(node.children ?? [], context),
          trailing: createElement(
            "span",
            { className: "flex items-center gap-1" },
            node.trailing === undefined
              ? toCountBadge(
                  countPicked(relation.descendants, selection.value),
                  relation.descendants.length,
                )
              : node.trailing,
            context.verb === undefined
              ? null
              : createElement(NodeMenu, {
                  name: node.label,
                  onSelect: (selected: NodeRelation) => {
                    selection.onValueChange(
                      toggleNodeValues(selection.value, relation[selected]),
                    );
                  },
                  states: toNodeStates(selection.value, relation),
                  verb: context.verb,
                }),
          ),
        });
      }
    }

    return rows;
  }

  /**
   * The rows with a count and node menu at every branch given a verb or boxed parents, else unchanged.
   */
  function withNodeMenus(
    rows: readonly CascaderNode[],
    items: readonly CascaderNode[],
    context: Readonly<{
      model: PickModel;
      onValueChange: (value: string[]) => void;
      parentBoxes?: boolean | undefined;
      relationSelection?:
        | undefined
        | {
            onValueChange: (value: string[]) => void;
            value: readonly string[];
          };
      value: readonly string[];
      verb?: string | undefined;
    }>,
  ): CascaderNode[] {
    return context.verb === undefined && context.parentBoxes !== true
      ? [...rows]
      : toNodeMenuItems(rows, {
          onValueChange: context.onValueChange,
          relations: listBranchRelations(items, context.model.isOffered),
          relationSelection: context.relationSelection,
          value: context.value,
          verb: context.verb,
        });
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    listBranchRelations,
    toBoxState,
    toggleParentBox,
    toNodeMenuItems,
    toParentItems,
    withNodeMenus,
  };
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
 * The rows with a box at every parent's head; presses pick the parent.
 */
function toParentItems(
  items: readonly CascaderNode[],
  context: Readonly<ParentContext>,
): CascaderNode[] {
  const rows: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of items) {
    rows.push(
      (node.children ?? []).length === 0 ? node : toParentRow(node, context),
    );
  }

  return rows;
}

/**
 * A parent's row: its children likewise, its icon led by a box when the parent is a pick.
 */
function toParentRow(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): CascaderNode {
  return {
    ...node,
    children: toParentItems(node.children ?? [], context),
    icon: createElement(
      "span",
      { className: "ms-1 flex items-center gap-2" },
      context.canPick(node)
        ? createElement(ParentBox, {
            name: node.label,
            onToggle: () => {
              context.onValueChange(toggleParentBox(node, context));
            },
            radio: node.radio,
            state: toBoxState(node, context),
          })
        : null,
      node.icon,
    ),
  };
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
