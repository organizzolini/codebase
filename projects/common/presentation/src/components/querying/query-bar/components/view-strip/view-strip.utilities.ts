import { createElement } from "react";

import { isModified } from "../../../query-menu-tree/query-menu-tree.utilities";
import { findOption, setSlice } from "../../query-bar.utilities";

import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
  QueryState,
} from "../../query-bar.types";
import type { MouseEvent, ReactElement } from "react";

// 🌎 Public Functions

/** The views, each row drawn as a link where one is given. */
export function toLinkedViews(
  value: QueryState,
  views: readonly QueryCatalogOption[],
  toHref: ((next: QueryState) => string | undefined) | undefined,
): QueryCatalogNodeOption[] {
  const linked: QueryCatalogNodeOption[] = [];

  for (const option of views) {
    const view =
      option.children === undefined
        ? option
        : {
            ...option,
            children: toLinkedViews(value, option.children, toHref),
          };
    const href = toHref?.(
      setSlice(toViewed(value, view), "viewing", { view: view.slug }),
    );

    linked.push(
      href === undefined
        ? view
        : {
            ...view,
            node: {
              label: view.name,
              render: toLink(href),
              value: view.slug,
            },
          },
    );
  }

  return linked;
}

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

  const first = new Map<string, unknown>(Object.entries(left));
  const second = new Map<string, unknown>(Object.entries(right));

  // A loop rather than a callback keeps the call stacks shallow.
  for (const key of only ?? new Set([...first.keys(), ...second.keys()])) {
    if (!isSame(first.get(key), second.get(key))) {
      return false;
    }
  }

  return true;
}

/** A row's link: the browser's on a modified click, else only a pick. */
function toLink(href: string): ReactElement {
  // The row draws its content inside, so none is written here.
  return createElement("a", {
    href,
    onClick: (event: MouseEvent) => {
      if (!isModified(event)) {
        event.preventDefault();
      }
    },
  });
}
