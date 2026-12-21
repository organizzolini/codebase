import { FILTER_PREFIX, RANGE_PREFIX } from "./filter-strip.constants";

import type {
  QueryFilterNode,
  QueryRangeBounds,
} from "../../query-bar.types";

// 🌎 Public Functions

/** The tree with a node added: to a group's children, else beside a leaf under a new AND. */
export function addNode(
  root: QueryFilterNode | undefined,
  node: QueryFilterNode,
): QueryFilterNode {
  if (root === undefined) {
    return { and: [node] };
  }

  if ("and" in root) {
    return { and: [...root.and, node] };
  }

  return "or" in root ? { or: [...root.or, node] } : { and: [root, node] };
}

/** Whether two trees, either possibly absent, are the same. */
export function isSameTree(
  first: QueryFilterNode | undefined,
  second: QueryFilterNode | undefined,
): boolean {
  return JSON.stringify(first) === JSON.stringify(second);
}

/** The children of a node: a group's list, a NOT's one, a leaf's none. */
export function listChildren(node: QueryFilterNode): readonly QueryFilterNode[] {
  if ("and" in node) {
    return node.and;
  }

  if ("or" in node) {
    return node.or;
  }

  return "not" in node ? [node.not] : [];
}

/**
 * The tree with the node at a path replaced by what a function returns, or
 * removed when it returns nothing; a path is child indexes from the root.
 */
export function mapAt(
  node: QueryFilterNode,
  path: readonly number[],
  replace: (found: QueryFilterNode) => QueryFilterNode | undefined,
): QueryFilterNode | undefined {
  const [index, ...rest] = path;

  if (index === undefined) {
    return replace(node);
  }

  const children: QueryFilterNode[] = [];

  for (const [position, child] of listChildren(node).entries()) {
    const kept = position === index ? mapAt(child, rest, replace) : child;

    if (kept !== undefined) {
      children.push(kept);
    }
  }

  return withChildren(node, children);
}

/**
 * The valid part of a tree being edited: a group needs a child, a range a
 * start or an end with the start not after the end. Whatever is left empty
 * or unbounded is dropped, and a group left childless drops with it.
 */
export function prune(node: QueryFilterNode): QueryFilterNode | undefined {
  if ("filter" in node || "range" in node) {
    return isValid(node) ? node : undefined;
  }

  const kept: QueryFilterNode[] = [];

  for (const child of listChildren(node)) {
    const pruned = prune(child);

    if (pruned !== undefined) {
      kept.push(pruned);
    }
  }

  return kept.length === 0 ? undefined : withChildren(node, kept);
}

/** Bounds from a start and an end, either left out when open. */
export function toBounds(
  start: number | undefined,
  end: number | undefined,
): QueryRangeBounds {
  return {
    ...(start === undefined ? {} : { start }),
    ...(end === undefined ? {} : { end }),
  };
}

/** The node an add-menu value stands for; a value it does not know stands for none. */
export function toNode(added: string): QueryFilterNode | undefined {
  if (added.startsWith(FILTER_PREFIX)) {
    return { filter: added.slice(FILTER_PREFIX.length) };
  }

  if (added.startsWith(RANGE_PREFIX)) {
    return { range: { field: added.slice(RANGE_PREFIX.length) } };
  }

  switch (added) {
    case "and": {
      return { and: [] };
    }
    case "not": {
      return { not: { and: [] } };
    }
    case "or": {
      return { or: [] };
    }
    default: {
      return undefined;
    }
  }
}

// 🔏 Private Functions

/** Whether a leaf is one the API takes: a range needs a start or an end, the start not after the end. */
function isValid(node: QueryFilterNode): boolean {
  if (!("range" in node)) {
    return true;
  }

  const { end, start } = node.range;

  if (start === undefined || end === undefined) {
    return start !== undefined || end !== undefined;
  }

  return start <= end;
}

/** The node with its children replaced; a NOT left childless is gone, a leaf has none to replace. */
function withChildren(
  node: QueryFilterNode,
  children: QueryFilterNode[],
): QueryFilterNode | undefined {
  if ("and" in node) {
    return { and: children };
  }

  if ("or" in node) {
    return { or: children };
  }

  if ("not" in node) {
    const [child] = children;

    return child === undefined ? undefined : { not: child };
  }

  return node;
}
