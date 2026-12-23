import { findOption } from "../../query-bar.utilities";

import type { QueryCatalogOption, QueryState } from "../../query-bar.types";

// 🌎 Public Functions

/** The picked view, unless the query no longer matches what it sets. */
export function toShownView(
  views: readonly QueryCatalogOption[],
  value: QueryState,
): string | undefined {
  const picked = value.viewing?.view;
  const query = findOption(views, picked ?? "")?.query;

  if (query === undefined) {
    return picked;
  }

  // Turning pages is still the same view.
  const { pagination: _pagination, viewing: _viewing, ...sets } = query;
  const keys = new Set([
    "filtering",
    "grouping",
    "sorting",
    ...Object.keys(sets),
  ]);

  return isSame(value, sets, keys) ? picked : undefined;
}

/** The query with a view's slices in place of its filter, group and sort. */
export function toViewed(
  value: QueryState,
  view: QueryCatalogOption | undefined,
): QueryState {
  if (view?.query === undefined) {
    return value;
  }

  const {
    filtering: _filtering,
    grouping: _grouping,
    sorting: _sorting,
    ...kept
  } = value;

  return { ...kept, ...view.query };
}

// 🔏 Private Functions

/** Whether two values hold the same, an absent key as good as undefined. */
function isSame(
  left: unknown,
  right: unknown,
  only?: ReadonlySet<string>,
): boolean {
  if (
    typeof left !== "object" ||
    typeof right !== "object" ||
    left === null ||
    right === null
  ) {
    return left === right;
  }

  const first = new Map(Object.entries(left));
  const second = new Map(Object.entries(right));
  const keys = only ?? new Set([...first.keys(), ...second.keys()]);

  return [...keys].every((key) => isSame(first.get(key), second.get(key)));
}
