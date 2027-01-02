import type {
  QueryMenuLimit,
  QueryMenuNode,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { UseMenuValuesResult } from "./use-menu-values.types";

// 🧩 Hook

/**
 * Reads and toggles the values beneath a menu's rows.
 */
export function useMenuValues(): UseMenuValuesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    canPick,
    hasBox,
    listLeaves,
    listValues,
    toChecked,
    toCounts,
    toggleAll,
    toggleValue,
  };
}

// 🔏 Private Functions

/** Whether a leaf is picked by a press, as no input or action takes it. */
function canPick(node: QueryMenuNode): boolean {
  return node.input === undefined && node.onPress === undefined;
}

/** Whether a branch draws a box; one standing for its leaves needs multiple picks. */
function hasBox(node: QueryMenuNode, multiple: boolean): boolean {
  if (node.input !== undefined) {
    return false;
  }

  return node.checkable === true || (multiple && node.checkable === "leaves");
}

/**
 * The enabled options beneath that a box picking leaves stands for;
 * `counted` adds checkable branches.
 */
function listLeaves(node: QueryMenuNode, counted = false): QueryMenuNode[] {
  const leaves: QueryMenuNode[] = [];
  const pending = [node];

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    // Nothing at or beneath a disabled node can be picked.
    if (next.disabled === true) {
      continue;
    }

    const isBranchNode = next.children !== undefined;

    if (
      next.input === undefined &&
      next.onPress === undefined &&
      (!isBranchNode || (counted && next.checkable === true))
    ) {
      leaves.push(next);
    }

    pending.unshift(...(next.children ?? []));
  }

  return leaves;
}

/** The distinct values of some nodes. */
function listValues(nodes: readonly QueryMenuNode[]): string[] {
  const values = new Set<string>();

  for (const node of nodes) {
    values.add(node.value);
  }

  return [...values];
}

/** A row's box: its own pick, or how many of the leaves it stands for are. */
function toChecked(
  row: QueryMenuRow,
  picked: readonly string[],
  counts: string | undefined,
): "mixed" | boolean {
  const { node } = row;

  if (row.isBranch && node.checkable === "leaves") {
    const state = toPickState(listValues(listLeaves(node)), picked);

    return state === false && node.partial === true ? "mixed" : state;
  }

  const isPicked = picked.includes(node.value);
  // Only something beneath a checkable branch being picked leaves its box mixed.
  const isPartial = node.partial === true || counts !== undefined;

  return !isPicked && node.checkable === true && isPartial ? "mixed" : isPicked;
}

/** How many of a branch's options and checkable branches are picked, as `picked/total`, or nothing when none are. */
function toCounts(
  node: QueryMenuNode,
  picked: readonly string[],
): string | undefined {
  // Picked branches count too, though never the node itself.
  const counted = new Set(listValues(listLeaves(node, true)));

  counted.delete(node.value);

  const values = [...counted];
  const count = values.filter((value) => picked.includes(value)).length;

  return count === 0 ? undefined : `${count}/${values.length}`;
}

/** The picks with values all added, or cleared when all were; nothing when none or capped. */
function toggleAll(
  picked: readonly string[],
  values: readonly string[],
  limit?: QueryMenuLimit,
): string[] | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const missing = values.filter((value) => !picked.includes(value));

  if (missing.length === 0) {
    return picked.filter((value) => !values.includes(value));
  }

  return limit?.blocks(missing) === true ? undefined : [...picked, ...missing];
}

/** The values with one added, or taken away when it is there. */
function toggleValue(values: readonly string[], value: string): string[] {
  const next = new Set(values);

  if (!next.delete(value)) {
    next.add(value);
  }

  return [...next];
}

/** Whether all, some or none of some values are picked. */
function toPickState(
  values: readonly string[],
  picked: readonly string[],
): "mixed" | boolean {
  let count = 0;

  for (const value of values) {
    count += picked.includes(value) ? 1 : 0;
  }

  if (count === 0) {
    return false;
  }

  return count === values.length || "mixed";
}
