import { useCallback } from "react";

import {
  CALLER_PREFIX,
  FOLDER_PREFIX,
} from "../../../query-bar/query-bar.constants";
import { useQueryCatalog } from "../../../query-link/hooks/use-query-catalog/use-query-catalog";

import type { QueryCatalogNodeOption } from "../../../query-bar/query-bar.types";
import type { UseQueryCatalogResult } from "../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { UseMenuNodesResult } from "./use-menu-nodes.types";

// 🧩 Hook

/**
 * Builds the menu rows of attributes, options and callers.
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
  return { splitCallerValues, toCallerMenu, toNodes, toReplaceMenu, toSingle };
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
    const { checkable: box, ...rest } = node;

    // A heading, and a branch only its rows pick, goes once none is free.
    if (isEmpty && (box === "leaves" || node.nests !== true)) continue;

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

/**
 * A menu's tree of the options, valued `${prefix}${slug}`. Rows nested beneath
 * a row's own options follow them.
 */
function toNodes(
  options: readonly QueryCatalogNodeOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const option of options) {
    const {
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
    } = option;
    const nested = children && toNodes(children, prefix);

    nodes.push({
      label: name,
      links,
      note,
      ...(defaultOpen === undefined ? {} : { defaultOpen }),
      ...(disabled === undefined ? {} : { disabled }),
      ...(icon === undefined ? {} : { icon }),
      ...(keywords === undefined ? {} : { keywords }),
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
    });
  }

  return nodes;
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
