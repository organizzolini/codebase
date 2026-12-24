import {
  listLeaves,
  listValues,
  toPickState,
} from "../../query-menu-tree.utilities";

import type { QueryMenuNode, QueryMenuRow } from "../../query-menu-tree.types";

// 🌎 Public Functions

/** A row's box: its own pick, or how many of the leaves it stands for are. */
export function toChecked(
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
export function toCounts(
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

// 🔏 Private Functions
