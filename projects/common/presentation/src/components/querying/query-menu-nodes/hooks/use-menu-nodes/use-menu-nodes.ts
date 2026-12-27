import {
  CALLER_PREFIX,
  CATEGORY_PREFIX,
  FOLDER_PREFIX,
} from "../../../query-bar/query-bar.constants";
import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalogNodeOption,
} from "../../../query-bar/query-bar.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import { useQueryCatalog } from "../../../query-bar/hooks/use-query-catalog/use-query-catalog";
import type { UseQueryCatalogResult } from "../../../query-bar/hooks/use-query-catalog/use-query-catalog.types";
import { useCallback } from "react";
import type { UseMenuNodesResult } from "./use-menu-nodes.types";

// 🧩 Hook

/**
 * DOC:use-menu-nodes
 */
export function useMenuNodes(): UseMenuNodesResult {
  // 🪝 Hooks
  const { toChanges } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toCallerMenu = useCallback(
    (
      catalog: Readonly<{
        items: readonly QueryMenuNode[];
        onChange: (next: string[], toggled: string[]) => void;
        value: readonly string[];
      }>,
      caller: Readonly<{
        items: readonly QueryMenuNode[];
        onPick: ((values: readonly string[]) => void) | undefined;
        picked: readonly string[];
      }>,
    ): Pick<QueryMenuModel, "items" | "onValueChange" | "value"> =>
      toCallerMenuUsing(toChanges, catalog, caller),
    [toChanges],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    splitCallerValues,
    toAttributeTree,
    toCallerMenu,
    toGroupRows,
    toLoadStatus,
    toNodes,
    toPlainWhenFlat,
    toReplaceMenu,
    toSingle,
  };
}

// 🔏 Private Functions

/** A menu's values apart: the caller's as they gave them, then the catalog's. */
function splitCallerValues(
  values: readonly string[],
): Record<"catalog" | "own", string[]> {
  const catalog: string[] = [];
  const own: string[] = [];

  for (const value of values) {
    if (value.startsWith(CALLER_PREFIX)) {
      own.push(value.slice(CALLER_PREFIX.length));
    } else {
      catalog.push(value);
    }
  }

  return { catalog, own };
}

/**
 * The rows a strip draws, each beneath its parents: one it does not offer only
 * heads them. An item with no `strips` is offered.
 */
function toAttributeTree<T extends QueryAttributeRow>(
  all: readonly T[],
  strip: "group" | "select" | "sort",
  prefix = "",
): { nodes: QueryMenuNode[]; rows: T[] } {
  const parents = toParents(all);
  const build = (item: T): T | undefined => {
    const nested: T[] = [];

    for (const child of all) {
      if (parents.get(child.slug)?.has(item.slug) !== true) continue;

      const drawn = build(child);

      if (drawn !== undefined) nested.push(drawn);
    }

    const isOffered = item.strips?.includes(strip) !== false;

    if (!isOffered && nested.length === 0) return undefined;

    const own = strip === "select" ? item.select?.note : undefined;
    const note = own ?? item.note;

    if (nested.length === 0) return { ...item, note };

    const path = `${prefix}${item.slug}`;
    const value = isOffered ? path : `${FOLDER_PREFIX}${path}`;
    let plain = true;

    for (const { category, children, node } of nested) {
      plain &&= (category ?? children ?? node?.lazy) === undefined;
    }

    return {
      ...item,
      children: nested,
      folder: !isOffered,
      node: {
        label: item.name,
        value,
        ...(isOffered ? item.node : {}),
        nests: true,
        plain,
      },
      note,
    };
  };
  const rows: T[] = [];

  for (const item of all) {
    const drawn = parents.has(item.slug) ? undefined : build(item);

    if (drawn !== undefined) rows.push(drawn);
  }

  return { nodes: toNodes(rows, prefix), rows };
}

/**
 * A menu ticking the caller's rows after the catalog's, valued apart, each change handed to whose rows it toggles.
 */
function toCallerMenuUsing(
  toChanges: UseQueryCatalogResult["toChanges"],
  catalog: Readonly<{
    items: readonly QueryMenuNode[];
    onChange: (next: string[], toggled: string[]) => void;
    value: readonly string[];
  }>,
  caller: Readonly<{
    items: readonly QueryMenuNode[];
    onPick: ((values: readonly string[]) => void) | undefined;
    picked: readonly string[];
  }>,
): Pick<QueryMenuModel, "items" | "onValueChange" | "value"> {
  const value = [
    ...catalog.value,
    ...caller.picked.map((entry) => `${CALLER_PREFIX}${entry}`),
  ];

  return {
    items: [...catalog.items, ...toCallerNodes(caller.items)],
    onValueChange: (next) => {
      const { added, removed } = toChanges(value, next);
      const toggled = splitCallerValues([...added, ...removed]);

      if (toggled.own.length > 0) {
        caller.onPick?.(toggled.own);
      }

      if (toggled.catalog.length > 0) {
        catalog.onChange(splitCallerValues(next).catalog, toggled.catalog);
      }
    },
    value,
  };
}

/** The attributes, each with its branch over its options, loaded on opening. */
function toGroupRows(
  attributes: readonly QueryAttribute[],
  checkable: boolean,
  failedAttributes: readonly string[] = [],
): QueryAttributeRow[] {
  const rows: QueryAttributeRow[] = [];

  for (const attribute of attributes) {
    const offered = attribute.discrete?.options;
    const node = toPlainWhenFlat({
      checkable,
      children:
        offered === undefined
          ? undefined
          : toNodes(offered, `${attribute.slug}/`),
      label: attribute.name,
      // Without `discrete` there is nothing to load, so it is a leaf.
      lazy: attribute.discrete !== undefined && offered === undefined,
      status: toLoadStatus(attribute, failedAttributes),
      value: attribute.slug,
    });

    rows.push({ ...attribute, node });
  }

  return rows;
}

/** What an attribute's menu says while its options are absent. */
function toLoadStatus(
  attribute: QueryAttribute | undefined,
  failedAttributes: readonly string[],
): string | undefined {
  if (attribute?.discrete === undefined || attribute.discrete.options) {
    return undefined;
  }

  return failedAttributes.includes(attribute.slug)
    ? "Could not load"
    : "Loading…";
}

/**
 * A menu's tree of the options, by category, valued `${prefix}${slug}`. Rows
 * nested beneath a row's own options follow them.
 */
function toNodes(
  options: readonly QueryCatalogNodeOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];
  const branches = new Map<string, QueryMenuNode[]>();

  for (const option of options) {
    const {
      category,
      children,
      defaultOpen,
      disabled,
      folder,
      icon,
      keywords,
      links,
      name,
      note,
      picksLeaves,
      solo,
    } = option;
    const nested = children && toNodes(children, prefix);
    const node: QueryMenuNode = {
      label: name,
      links,
      note,
      ...(defaultOpen === undefined ? {} : { defaultOpen }),
      ...(disabled === undefined ? {} : { disabled }),
      ...(icon === undefined ? {} : { icon }),
      ...(keywords === undefined ? {} : { keywords }),
      ...(solo === undefined ? {} : { solo }),
      value: `${prefix}${option.slug}`,
      ...(nested === undefined
        ? {}
        : {
            checkable: picksLeaves === true ? "leaves" : folder !== true,
            children: nested,
          }),
      ...option.node,
      // What a row nests follows its own options.
      ...(option.node?.nests === true && {
        children: [...(option.node.children ?? []), ...(nested ?? [])],
      }),
    };

    if (category === undefined) {
      nodes.push(node);
      continue;
    }

    let branch = branches.get(category);

    if (branch === undefined) {
      branch = [];
      branches.set(category, branch);
      nodes.push({
        children: branch,
        defaultOpen: true,
        label: category,
        value: `${CATEGORY_PREFIX}${prefix}${category}`,
      });
    }

    branch.push(node);
  }

  return nodes;
}

/** The node, without an ellipsis menu when no branch sits beneath it. */
function toPlainWhenFlat(node: QueryMenuNode): QueryMenuNode {
  for (const child of node.children ?? []) {
    if (child.children !== undefined) {
      return node;
    }
  }

  return { ...node, plain: true };
}

/**
 * The single-pick menu that replaces one pick: it offers no other pick, and
 * picking the current one again changes nothing.
 */
function toReplaceMenu(
  items: readonly QueryMenuNode[],
  picks: Readonly<{
    current: string;
    picked: readonly string[];
  }>,
  onReplace: (next: string) => void,
): QueryMenuModel {
  const { current, picked } = picks;
  const others = new Set(picked);
  others.delete(current);

  return {
    items: toFree(items, others),
    multiple: false,
    onValueChange: toSingle((next) => {
      if (next !== current) {
        onReplace(next);
      }
    }),
    value: [current],
  };
}

/** Hands a single-pick menu's one value to a handler. */
function toSingle(onPick: (value: string) => void): (values: string[]) => void {
  return (values) => {
    for (const value of values.slice(0, 1)) {
      onPick(value);
    }
  };
}

/** The caller's rows, valued apart from every catalog row. */
function toCallerNodes(items: readonly QueryMenuNode[]): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of items) {
    nodes.push({
      ...node,
      ...(node.children && { children: toCallerNodes(node.children) }),
      value: `${CALLER_PREFIX}${node.value}`,
    });
  }

  return nodes;
}

/** The nodes less others' picks and emptied folders. A pick that nests free rows stays as their folder. */
function toFree(
  nodes: readonly QueryMenuNode[],
  others: ReadonlySet<string>,
): QueryMenuNode[] {
  const free: QueryMenuNode[] = [];

  for (const node of nodes) {
    const children = node.children && toFree(node.children, others);
    const isEmpty = children?.length === 0;
    const { checkable: _box, ...rest } = node;

    if (isEmpty && node.value.startsWith(CATEGORY_PREFIX)) continue;

    if (others.has(node.value)) {
      if (node.nests === true && !isEmpty) {
        const value = `${FOLDER_PREFIX}${node.value}`;

        free.push({ ...rest, children, value });
      }
    } else if (node.nests === true && isEmpty) {
      const { children: _none, ...leaf } = rest;

      free.push(leaf);
    } else {
      free.push(children === undefined ? node : { ...node, children });
    }
  }

  return free;
}

/** Each row's parents by slug, without unknown ones or any closing a cycle. */
function toParents(
  all: readonly QueryAttributeRow[],
): ReadonlyMap<string, ReadonlySet<string>> {
  const known = new Set<string>();
  const parents = new Map<string, Set<string>>();

  for (const item of all) known.add(item.slug);

  // Loops, as a callback would deepen the strips' call stacks.
  for (const item of all) {
    for (const parent of item.parents ?? []) {
      // The parent and all above it: a set grows as it is walked.
      const above = new Set([parent]);

      for (const slug of above) {
        for (const next of parents.get(slug) ?? []) above.add(next);
      }

      if (known.has(parent) && !above.has(item.slug)) {
        parents.set(
          item.slug,
          (parents.get(item.slug) ?? new Set()).add(parent),
        );
      }
    }
  }

  return parents;
}
