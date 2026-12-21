import { useQueryMenuItems } from "../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items";
import { useNodeMenu } from "../use-node-menu/use-node-menu";

import { useQueryMenuKeys } from "./hooks/use-query-menu-keys/use-query-menu-keys";
import { useQueryMenuPress } from "./hooks/use-query-menu-press/use-query-menu-press";
import { useQueryMenuRows } from "./hooks/use-query-menu-rows/use-query-menu-rows";
import {
  PLAIN_ACTION,
  PLAIN_BRANCH,
  PLAIN_FOLDER,
} from "./use-query-menu-tree.constants";

import type { PickModel } from "../../../calendar-page/components/index-calendar/hooks/use-query-menu-items/use-query-menu-items.types";
import type { QueryMenuRow } from "./hooks/use-query-menu-rows/use-query-menu-rows.types";
import type {
  ModelTools,
  QueryMenuKeyAction,
  QueryMenuKeyState,
  QueryMenuRowModel,
  QueryMenuTreeContext,
  QueryMenuTreeModel,
  TreeFacts,
  UseQueryMenuTreeResult,
} from "./use-query-menu-tree.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how a menu's tree finds, keeps, opens, picks and draws its rows, and what a press or a key does.
 */
export function useQueryMenuTree(): UseQueryMenuTreeResult {
  // 🪝 Hooks
  const nodeMenu = useNodeMenu();
  const menuItems = useQueryMenuItems();
  const keys = useQueryMenuKeys();
  const press = useQueryMenuPress();
  const rows = useQueryMenuRows();

  // 🏗 Setup
  const tools = { keys, nodeMenu, press, rows };

  // 💪 Handlers
  const createTreeModel = (
    items: readonly CascaderNode[],
    context: Readonly<QueryMenuTreeContext>,
  ): QueryMenuTreeModel => buildTreeModel(tools, items, context);
  const readKey = (
    key: string,
    state: Readonly<QueryMenuKeyState>,
  ): QueryMenuKeyAction | undefined => pickKeyAction(tools, key, state);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ...menuItems,
    ...keys,
    ...press,
    ...rows,
    createTreeModel,
    readKey,
  };
}

// 🔏 Private Functions

/**
 * What each row draws and what a press does, from the tree's picks.
 */
function buildTreeModel(
  tools: ModelTools,
  items: readonly CascaderNode[],
  context: Readonly<QueryMenuTreeContext>,
): QueryMenuTreeModel {
  const { press } = tools;
  const model = press.toPickModel(items, {
    branchBoxes: context.branchBoxes,
    branchTags: context.branchTags,
    cascade: context.cascade,
    parentBoxes: context.parentBoxes,
    selectable: context.selectable,
    value: context.value,
  });
  const hasBranchRows = context.verb !== undefined || context.parentBoxes;
  const facts: TreeFacts = {
    context,
    isPick: (node) =>
      node.disabled !== true &&
      context.inputs?.[node.value] === undefined &&
      canPick(model.selectable, node),
    links: context.links ?? {},
    model,
    parentContext: {
      canPick:
        context.branchBoxes === true && context.branchTags !== true
          ? () => false
          : model.isOffered,
      onValueChange: context.onValueChange,
      value: context.value,
    },
    relations: hasBranchRows
      ? press.listBranchRelations(items, model.isOffered)
      : new Map(),
    selection: context.relationSelection ?? context,
  };
  const { handleValueChange } = press.createPressHandlers({
    items,
    model,
    onValueChange: context.onValueChange,
    parentBoxes: context.parentBoxes,
    value: context.value,
  });

  return {
    keep: (node) => (node.children ?? []).length === 0 || facts.isPick(node),
    modelOf: (row) => toRowModel(tools, facts, row),
    pressRow: (row, toggleOpen) => {
      if (row.node.disabled === true) {
        return;
      }

      if (facts.isPick(row.node)) {
        pickRow(facts, handleValueChange, row.node.value);
      } else if (row.isBranch) {
        toggleOpen();
      }
    },
  };
}

/**
 * Whether a row can be picked by pressing it, as the list is told.
 */
function canPick(
  selectable: PickModel["selectable"],
  node: CascaderNode,
): boolean {
  if (typeof selectable === "function") {
    return selectable(node);
  }

  return selectable === "any" || (node.children ?? []).length === 0;
}

/** Whether a node is marked as a plain folder whose own checkbox is independent of child leaves. */
function isPlainFolder(node: CascaderNode): boolean {
  return PLAIN_FOLDER.safeParse(node.data).data?.folder === true;
}

/**
 * The leaves beneath a node, or the node itself when it holds none.
 */
function listLeafValues(node: CascaderNode): string[] {
  const children = node.children ?? [];

  return children.length === 0
    ? [node.value]
    : children.flatMap((child) => listLeafValues(child));
}

/**
 * What a key does: moves the highlight, presses, opens or closes a row.
 */
function pickKeyAction(
  tools: ModelTools,
  key: string,
  state: Readonly<QueryMenuKeyState>,
): QueryMenuKeyAction | undefined {
  if (key === "ArrowDown" || key === "ArrowUp") {
    return {
      kind: "highlight",
      value: tools.rows.findNextRow(
        state.rows,
        state.highlighted,
        key === "ArrowDown" ? 1 : -1,
      ),
    };
  }

  const row = state.rows.find(
    (entry) => entry.node.value === state.highlighted,
  );

  return row === undefined ? undefined : pickRowKey(tools, key, { row, state });
}

/**
 * Picks a row: several tick it on or off, one replaces the pick.
 */
function pickRow(
  facts: TreeFacts,
  handleValueChange: (next: string[]) => void,
  value: string,
): void {
  if (facts.context.multiple) {
    handleValueChange(toggleValue(facts.model.shown, value));
  } else {
    facts.context.onValueChange([value]);
  }
}

/**
 * Reads a key on the highlighted row: Enter presses, Right opens, Left closes.
 */
function pickRowKey(
  tools: ModelTools,
  key: string,
  context: Readonly<{ row: QueryMenuRow; state: QueryMenuKeyState }>,
): QueryMenuKeyAction | undefined {
  const { row, state } = context;

  if (key === "Enter") {
    return { kind: "press", value: row.node.value };
  }

  // The search box keeps Left and Right while it holds text.
  if (state.query !== "") {
    return undefined;
  }

  if (key === "ArrowRight" && row.isBranch && !row.isExpanded) {
    return { kind: "open", value: row.node.value };
  }

  const target =
    key === "ArrowLeft"
      ? tools.keys.findLeftTarget(
          state.items,
          state.open,
          state.rows.indexOf(row),
        )
      : undefined;

  return target === undefined
    ? undefined
    : { kind: "close", parent: target.parent };
}

/**
 * The control at a row's head: a parent's own box, a pick's box or radio, or none.
 */
function toControl(
  tools: ModelTools,
  facts: TreeFacts,
  row: QueryMenuRow,
): QueryMenuRowModel["control"] {
  if (PLAIN_ACTION.safeParse(row.node.data).data?.action === true) {
    return undefined;
  }

  const { context } = facts;
  const isRadio =
    context.radio === true || !context.multiple || row.node.radio === true;

  if (row.isBranch && context.parentBoxes === true) {
    return toParentBoxControl(row.node, { facts, isRadio, tools });
  }

  return facts.isPick(row.node)
    ? {
        isRadio,
        onToggle: undefined,
        state: toPickedState(facts, row.node),
      }
    : undefined;
}

/**
 * The values with one added, or taken away when it is there.
 */
function toggleValue(value: readonly string[], one: string): string[] {
  return value.includes(one)
    ? value.filter((entry) => entry !== one)
    : [...value, one];
}

/** Builds a branch's own parent checkbox/radio control when `parentBoxes` is enabled. */
function toParentBoxControl(
  node: CascaderNode,
  context: Readonly<{
    facts: TreeFacts;
    isRadio: boolean;
    tools: ModelTools;
  }>,
): QueryMenuRowModel["control"] {
  const { facts, isRadio, tools } = context;

  if (!facts.parentContext.canPick(node)) {
    return undefined;
  }

  return {
    isRadio,
    onToggle: () => {
      facts.context.onValueChange(
        tools.press.toggleParentBox(
          { ...node, radio: isRadio },
          facts.parentContext,
        ),
      );
    },
    state:
      tools.press.toBoxState(node, facts.parentContext) === "checked"
        ? "checked"
        : "unchecked",
  };
}

/**
 * Whether an item is ticked: in the shown picks, or the one pick of a list of one.
 */
function toPicked(facts: TreeFacts, node: CascaderNode): boolean {
  return facts.context.multiple
    ? facts.model.shown.includes(node.value)
    : facts.context.value[0] === node.value;
}

/**
 * Checked when the item is picked, indeterminate when only some of the rows beneath a branch are, else unchecked.
 */
function toPickedState(
  facts: TreeFacts,
  node: CascaderNode,
): "checked" | "indeterminate" | "unchecked" {
  if (toPicked(facts, node)) {
    return "checked";
  }

  if (
    !facts.context.multiple ||
    node.radio === true ||
    (node.children ?? []).length === 0 ||
    isPlainFolder(node)
  ) {
    return "unchecked";
  }

  return listLeafValues(node).some((value) => facts.model.shown.includes(value))
    ? "indeterminate"
    : "unchecked";
}

/**
 * What one row draws beyond its name: its control, its count and its ellipsis.
 */
function toRowModel(
  tools: ModelTools,
  facts: TreeFacts,
  row: QueryMenuRow,
): QueryMenuRowModel {
  const { nodeMenu } = tools;
  const { selection } = facts;
  const relation = facts.relations.get(row.node.value);

  return {
    control: toControl(tools, facts, row),
    // A row's own count, such as one the event menu draws, stands in for the picked count.
    counts:
      toTrailingText(row.node) ??
      (relation === undefined
        ? undefined
        : nodeMenu.toCountText(
            nodeMenu.countPicked(relation.descendants, selection.value),
            relation.descendants.length,
          )),
    ellipsis:
      relation === undefined ||
      facts.context.verb === undefined ||
      PLAIN_BRANCH.safeParse(row.node.data).data?.plain === true
        ? undefined
        : {
            onSelect: (selected) => {
              selection.onValueChange(
                nodeMenu.toggleNodeValues(selection.value, relation[selected]),
              );
            },
            states: nodeMenu.toNodeStates(selection.value, relation),
          },
    input: facts.context.inputs?.[row.node.value],
    isPicked: toPicked(facts, row.node),
    search: facts.links[row.node.value],
  };
}

/**
 * The text a leaf carries at its right, such as the rows a page covers; none for any other trailing node.
 */
function toTrailingText(node: CascaderNode): string | undefined {
  return typeof node.trailing === "string" ? node.trailing : undefined;
}
