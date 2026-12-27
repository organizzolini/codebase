import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../query-menu-tree.types";
import type { UseMenuValuesResult } from "./use-menu-values.types";

// 🧩 Hook

/**
 * DOC:use-menu-values
 */
export function useMenuValues(): UseMenuValuesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    hasBox,
    isUnloaded,
    listLeaves,
    listRelations,
    listValues,
    toggleAll,
    toggleValue,
    toPickState,
  };
}

// 🔏 Private Functions

/** Whether a branch draws a box; one standing for its leaves needs multiple picks. */
function hasBox(node: QueryMenuNode, multiple: boolean): boolean {
  if (node.input !== undefined) {
    return false;
  }

  return node.checkable === true || (multiple && node.checkable === "leaves");
}

/** Whether a box stands for leaves that have not arrived. */
function isUnloaded({ checkable, children }: QueryMenuNode): boolean {
  return checkable === "leaves" && children === undefined;
}

/**
 * The enabled options beneath that a box picking leaves stands for, none
 * solo; `counted` adds those and checkable branches.
 */
function listLeaves(node: QueryMenuNode, counted = false): QueryMenuNode[] {
  const leaves: QueryMenuNode[] = [];
  const pending = [node];

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    // Nothing at or beneath a disabled node can be picked.
    if (next.disabled === true) {
      continue;
    }

    const isBranchNode = next.children !== undefined || next.lazy === true;

    if (
      next.input === undefined &&
      (counted || next.solo !== true) &&
      (!isBranchNode || (counted && next.checkable === true))
    ) {
      leaves.push(next);
    }

    pending.unshift(...(next.children ?? []));
  }

  return leaves;
}

/** What each ellipsis menu item takes from beneath a branch, distinct. */
function listRelations(
  node: QueryMenuNode,
): Record<"children" | "descendants" | "leaves", string[]> {
  const nodes = listLeaves(node, true).filter(
    (found) => found !== node && found.solo !== true,
  );

  return {
    children: listValues(
      nodes.filter((found) => node.children?.includes(found)),
    ),
    descendants: listValues(nodes),
    leaves: listValues(listLeaves(node)),
  };
}

/** The distinct values of some nodes. */
function listValues(nodes: readonly QueryMenuNode[]): string[] {
  const values = new Set<string>();

  for (const node of nodes) {
    values.add(node.value);
  }

  return [...values];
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
