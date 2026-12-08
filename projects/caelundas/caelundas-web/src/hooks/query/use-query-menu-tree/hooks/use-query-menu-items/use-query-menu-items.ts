import type {
  CascaderExpansion,
  UseQueryMenuItemsResult,
} from "./use-query-menu-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how a cascader's rows are found, kept, opened and drawn.
 */
export function useQueryMenuItems(): UseQueryMenuItemsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findAncestorValues,
    findCascaderItem,
    keepHiddenValues,
    listOpenBranches,
    resolveExpansion,
    resolveSelectable,
    toExpansion,
    toRows,
  };
}

// 🔏 Private Functions

/**
 * The values of the branches above each picked row, outermost first, so a tree can open to what is picked.
 */
function findAncestorValues(
  items: readonly CascaderNode[],
  picked: readonly string[],
): string[] {
  const ancestors: string[] = [];
  const pending: { node: CascaderNode; path: readonly string[] }[] = [...items]
    .toReversed()
    .map((node) => ({ node, path: [] }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    if (picked.includes(entry.node.value)) {
      ancestors.push(...entry.path);
    }

    const path = [...entry.path, entry.node.value];

    for (const child of (entry.node.children ?? []).toReversed()) {
      pending.push({ node: child, path });
    }
  }

  return [...new Set(ancestors)];
}

/**
 * The row of a value, searched through every branch, or nothing.
 */
function findCascaderItem(
  items: readonly CascaderNode[],
  value: string,
): CascaderNode | undefined {
  const pending = [...items].toReversed();

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    if (item.value === value) {
      return item;
    }

    pending.push(...(item.children ?? []).toReversed());
  }

  return undefined;
}

/**
 * The values after a change, with the earlier ones the list does not offer kept.
 */
function keepHiddenValues(
  next: readonly string[],
  previous: readonly string[],
  items: readonly CascaderNode[],
): string[] {
  const offered = new Set<string>();
  const pending = [...items];

  for (let item = pending.pop(); item !== undefined; item = pending.pop()) {
    offered.add(item.value);
    pending.push(...(item.children ?? []));
  }

  return [...next, ...previous.filter((value) => !offered.has(value))];
}

/**
 * The branches open before any press: those the owner holds, else those to open at first.
 */
function listOpenBranches(
  expanded: readonly string[] | undefined,
  defaultExpanded: readonly string[] | undefined,
): string[] {
  return [...(expanded ?? defaultExpanded ?? [])];
}

/**
 * The expansion props: always controlled by the owner's state so Left can close a branch.
 */
function resolveExpansion(
  mode: "columns" | "drill" | "tree",
  context: Readonly<{
    current: readonly string[];
    defaultExpanded: readonly string[] | undefined;
    expanded: readonly string[] | undefined;
    onExpandedChange: ((expanded: string[]) => void) | undefined;
    update: (expanded: string[]) => void;
  }>,
): CascaderExpansion {
  return mode === "tree"
    ? { expanded: [...context.current], onExpandedChange: context.update }
    : toExpansion(
        context.defaultExpanded,
        context.expanded,
        context.onExpandedChange,
      );
}

/**
 * Which rows can be picked: the ones named, else every row when a pick cascades beneath it, else only leaves.
 */
function resolveSelectable(
  cascade: boolean,
  selectable: ((node: CascaderNode) => boolean) | undefined,
): "any" | "leaf" | ((node: CascaderNode) => boolean) {
  if (selectable !== undefined) {
    return selectable;
  }

  return cascade ? "any" : "leaf";
}

/**
 * The cascader's expansion props, leaving out the ones not given.
 */
function toExpansion(
  defaultExpanded: readonly string[] | undefined,
  expanded: readonly string[] | undefined,
  onExpandedChange: ((expanded: string[]) => void) | undefined,
): CascaderExpansion {
  return {
    ...(defaultExpanded === undefined
      ? {}
      : { defaultExpanded: [...defaultExpanded] }),
    ...(expanded === undefined ? {} : { expanded: [...expanded] }),
    ...(onExpandedChange === undefined ? {} : { onExpandedChange }),
  };
}

/**
 * The rows marked to draw round radios, every branch beneath them too.
 */
function toRadioItems(items: readonly CascaderNode[]): CascaderNode[] {
  const marked: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const item of items) {
    marked.push({
      ...item,
      ...(item.children === undefined
        ? {}
        : { children: toRadioItems(item.children) }),
      radio: true,
    });
  }

  return marked;
}

/**
 * The rows a list draws: the items, as round radios when it picks one.
 */
function toRows(
  items: readonly CascaderNode[],
  radio: boolean | undefined,
): CascaderNode[] {
  return radio === true ? toRadioItems(items) : [...items];
}
