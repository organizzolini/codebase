import type { QueryFilterNode } from "../../query-bar.types";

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

  return withChildren(
    node,
    listChildren(node).flatMap((child, position) =>
      position === index ? toList(mapAt(child, rest, replace)) : [child],
    ),
  );
}

// 🔏 Private Functions

/** A list of the node, or of none. */
function toList(node: QueryFilterNode | undefined): QueryFilterNode[] {
  return node === undefined ? [] : [node];
}

/** The node with its children replaced; a NOT left childless is gone, a leaf has none to replace. */
function withChildren(
  node: QueryFilterNode,
  children: readonly QueryFilterNode[],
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
