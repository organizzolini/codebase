import type { QueryFacetModel } from "../query-strip/query-strip.types";
import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type { QueryCatalogOption, QueryState } from "./query-bar.types";

// 🏷️ Types

/** A slice of the query that is optional, which the bar may remove. */
type SliceKey =
  | "filtering"
  | "grouping"
  | "pagination"
  | "selecting"
  | "sorting"
  | "viewing";

// 🌎 Public Functions

/** The name of the option with a slug, else the slug itself. */
export function nameOf(
  options: readonly QueryCatalogOption[],
  slug: string,
): string {
  return options.find((option) => option.slug === slug)?.name ?? slug;
}

/** The query with one optional slice set, or removed when undefined. */
export function setSlice<K extends SliceKey>(
  value: QueryState,
  key: K,
  slice: QueryState[K],
): QueryState {
  const next: QueryState = { ...value };

  if (slice === undefined) {
    delete next[key];
  } else {
    next[key] = slice;
  }

  return next;
}

/** A menu's tree of the options, a leaf each, valued by `${prefix}${slug}`. */
export function toNodes(
  options: readonly QueryCatalogOption[],
  prefix = "",
): QueryMenuNode[] {
  return options.map((option) => ({
    label: option.name,
    links: option.links,
    note: option.note,
    value: `${prefix}${option.slug}`,
  }));
}

/** A button per pick that removes it when pressed. */
export function toPickFacets(
  picks: readonly { name: string; value: string }[],
  onRemove: (value: string) => void,
): QueryFacetModel[] {
  return picks.map((pick) => ({
    key: pick.value,
    label: pick.name,
    onPress: () => {
      onRemove(pick.value);
    },
    title: `Remove ${pick.name}`,
  }));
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
