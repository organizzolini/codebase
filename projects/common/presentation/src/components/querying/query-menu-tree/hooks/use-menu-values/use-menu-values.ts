import type {
  QueryMenuLimit,
  QueryMenuNode,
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
    hasBox,
    listLeaves,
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
