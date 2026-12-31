import { CALLER_PREFIX } from "../../../query-bar/query-bar.constants";

import type { QueryCatalogNodeOption } from "../../../query-bar/query-bar.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { UseMenuNodesResult } from "./use-menu-nodes.types";

// 🧩 Hook

/**
 * Builds the menu rows of attributes, options and callers.
 */
export function useMenuNodes(): UseMenuNodesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toCallerMenu, toNodes, toSingle };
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
function toCallerMenu(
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
      const toggled = splitCallerValues(toChanges(value, next));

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

/** What a new set of picks adds to the previous one, then what it takes away. */
function toChanges(
  previous: readonly string[],
  next: readonly string[],
): string[] {
  const before = new Set(previous);
  const after = new Set(next);

  const toggled: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const value of after) {
    if (!before.has(value)) {
      toggled.push(value);
    }
  }

  for (const value of before) {
    if (!after.has(value)) {
      toggled.push(value);
    }
  }

  return toggled;
}

/**
 * A menu's tree of the options, valued `${prefix}${slug}`.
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
      header,
      icon,
      keywords,
      links,
      name,
      note,
    } = option;
    const nested = children && toNodes(children, prefix);

    nodes.push({
      label: name,
      links,
      note,
      ...(defaultOpen === undefined ? {} : { defaultOpen }),
      ...(disabled === undefined ? {} : { disabled }),
      ...(header === undefined ? {} : { header }),
      ...(icon === undefined ? {} : { icon }),
      ...(keywords === undefined ? {} : { keywords }),
      value: `${prefix}${option.slug}`,
      ...(nested === undefined
        ? {}
        : {
            checkable: folder !== true,
            children: nested,
          }),
      ...option.node,
    });
  }

  return nodes;
}

/** Hands a single-pick menu's one value to a handler. */
function toSingle(onPick: (value: string) => void): (values: string[]) => void {
  return (values) => {
    for (const value of values.slice(0, 1)) {
      onPick(value);
    }
  };
}
