import { DEFAULT_PAGE_SIZE, PAGE_KEEPING_SLICES } from "./query-bar.constants";

import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../query-strip/query-strip.types";
import type {
  QueryCatalogOption,
  QueryInputShape,
  QuerySliceKey,
  QueryState,
} from "./query-bar.types";

// 🌎 Public Functions

/** The name of the option with a slug, else the slug itself. */
export function nameOf(
  options: readonly QueryCatalogOption[],
  slug: string,
): string {
  for (const option of options) {
    if (option.slug === slug) {
      return option.name;
    }
  }

  return slug;
}

/**
 * The query with one optional slice set, or removed when undefined. A slice
 * that changes the results returns to the first page.
 */
export function setSlice<K extends QuerySliceKey>(
  value: QueryState,
  key: K,
  slice: QueryState[K],
): QueryState {
  const next: QueryState = { ...value };

  if (slice === undefined) {
    Reflect.deleteProperty(next, key);
  } else {
    next[key] = slice;
  }

  if (next.pagination !== undefined && !PAGE_KEEPING_SLICES.has(key)) {
    next.pagination = { ...next.pagination, page: 1 };
  }

  return next;
}

/** A menu's tree of the options, a leaf each, valued by `${prefix}${slug}`. */
export function toNodes(
  options: readonly QueryCatalogOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const option of options) {
    nodes.push({
      label: option.name,
      links: option.links,
      note: option.note,
      value: `${prefix}${option.slug}`,
    });
  }

  return nodes;
}

/** A button per pick that removes it, handing the others to a handler. */
export function toPickFacets(
  picks: readonly { name: string; value: string }[],
  onChange: (values: string[]) => void,
): QueryFacetModel[] {
  const facets: QueryFacetModel[] = [];

  for (const pick of picks) {
    const others: string[] = [];

    for (const other of picks) {
      if (other.value !== pick.value) {
        others.push(other.value);
      }
    }

    facets.push({
      key: pick.value,
      label: pick.name,
      onPress: () => {
        onChange(others);
      },
      title: `Remove ${pick.name}`,
    });
  }

  return facets;
}

/**
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(state: QueryState): QueryInputShape {
  const { filtering, grouping, selecting, sorting, viewing } = state;

  return {
    ...(filtering === undefined ? {} : { filtering }),
    ...(grouping === undefined
      ? {}
      : { grouping: { levels: [...grouping.levels] } }),
    pagination: state.pagination ?? { page: 1, size: DEFAULT_PAGE_SIZE },
    ...(selecting === undefined
      ? {}
      : {
          selecting: {
            fields: [...selecting.fields],
            tags: [...selecting.tags],
          },
        }),
    ...(sorting === undefined
      ? {}
      : { sorting: { levels: [...sorting.levels] } }),
    ...(viewing === undefined ? {} : { viewing }),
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
