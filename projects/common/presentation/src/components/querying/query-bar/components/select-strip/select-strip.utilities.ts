import {
  toNodes,
  toPlainWhenFlat,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { findOption } from "../../query-bar.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryPickLook,
} from "../../query-bar.types";

// 🌎 Public Functions

/** The list with the moved picks put, in their order, where they were. */
export function toReordered(
  values: readonly string[],
  moved: readonly string[],
): string[] {
  const places = new Set(moved);
  const next = [...moved];
  const reordered: string[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const value of values) {
    reordered.push(places.has(value) ? (next.shift() ?? value) : value);
  }

  return reordered;
}

/** The menu of the catalog's tree, no ellipsis on a branch of leaves. */
export function toSelectItems(
  selects: readonly QueryCatalogOption[],
): QueryMenuNode[] {
  const items: QueryMenuNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of toNodes(selects)) items.push(toPlainWhenFlat(node));

  return items;
}

/** A pick's facet, drawn even where the tree lacks it, and its run. */
export function toSelectPick(
  { describeSelect, selectRun, selects = [] }: QueryCatalog,
  slug: string,
  values: readonly string[],
): QueryPickLook & { own: string[] } {
  const look = findOption(selects, slug) ??
    describeSelect?.(slug) ?? { name: slug };
  // Without runs, both sides are undefined, so every pick is in one.
  const run = selectRun?.(slug);
  const own: string[] = [];

  for (const value of values) {
    if (selectRun?.(value) === run) own.push(value);
  }

  return { icon: look.icon, name: look.name, own, title: look.title };
}

// 🔏 Private Functions
