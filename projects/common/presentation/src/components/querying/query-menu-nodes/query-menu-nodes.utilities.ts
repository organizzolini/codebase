import {
  CALLER_PREFIX,
  CATEGORY_PREFIX,
} from "../query-bar/query-bar.constants";
import { toChanges } from "../query-bar/query-bar.utilities";

import type {
  QueryCatalogGroup,
  QueryCatalogNodeOption,
} from "../query-bar/query-bar.types";
import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../query-strip/query-strip.types";

// 🌎 Public Functions

/** A menu's values apart: the caller's as they gave them, then the catalog's. */
export function splitCallerValues(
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
export function toCallerMenu(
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

/** A menu's branch per group over its filters, loaded on opening. */
export function toGroupNodes(
  groups: readonly QueryCatalogGroup[],
  checkable: boolean,
  failedGroups: readonly string[] = [],
): QueryMenuNode[] {
  const options: QueryCatalogNodeOption[] = [];

  for (const group of groups) {
    const { children: nested } = group;
    const filters =
      group.filters === undefined
        ? undefined
        : toNodes(group.filters, `${group.slug}/`);
    const node = toPlainWhenFlat({
      checkable,
      children:
        nested === undefined
          ? filters
          : [
              ...(filters ?? []),
              ...toGroupNodes(nested, checkable, failedGroups),
            ],
      label: group.name,
      lazy: group.filters === undefined,
      status: toLoadStatus(group, failedGroups),
      value: group.slug,
    });

    options.push({ ...group, node });
  }

  return toNodes(options);
}

/** What a group's menu says while its filters are absent. */
export function toLoadStatus(
  group: QueryCatalogGroup | undefined,
  failedGroups: readonly string[],
): string | undefined {
  if (group === undefined || group.filters !== undefined) {
    return undefined;
  }

  return failedGroups.includes(group.slug) ? "Could not load" : "Loading…";
}

/** A menu's tree of the options, by category, valued `${prefix}${slug}`. */
export function toNodes(
  options: readonly QueryCatalogNodeOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];
  const branches = new Map<string, QueryMenuNode[]>();

  for (const option of options) {
    const { category, children, disabled, folder, icon, name } = option;
    const { keywords, links, note } = option;
    const node: QueryMenuNode = {
      label: name,
      links,
      note,
      ...(disabled === undefined ? {} : { disabled }),
      ...(icon === undefined ? {} : { icon }),
      ...(keywords === undefined ? {} : { keywords }),
      value: `${prefix}${option.slug}`,
      ...(children === undefined
        ? {}
        : {
            checkable: folder !== true,
            children: toNodes(children, prefix),
          }),
      ...option.node,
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
export function toPlainWhenFlat(node: QueryMenuNode): QueryMenuNode {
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
export function toReplaceMenu(
  items: readonly QueryMenuNode[],
  picks: Readonly<{ current: string; picked: readonly string[] }>,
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
export function toSingle(
  onPick: (value: string) => void,
): (values: string[]) => void {
  return (values) => {
    for (const value of values.slice(0, 1)) {
      onPick(value);
    }
  };
}

// 🔏 Private Functions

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

/** The nodes less others' picks, and less any category that empties. */
function toFree(
  nodes: readonly QueryMenuNode[],
  others: ReadonlySet<string>,
): QueryMenuNode[] {
  const free: QueryMenuNode[] = [];

  for (const node of nodes) {
    const children = node.children && toFree(node.children, others);
    const isEmptied =
      node.value.startsWith(CATEGORY_PREFIX) && children?.length === 0;

    if (!others.has(node.value) && !isEmptied) {
      free.push(children === undefined ? node : { ...node, children });
    }
  }

  return free;
}
