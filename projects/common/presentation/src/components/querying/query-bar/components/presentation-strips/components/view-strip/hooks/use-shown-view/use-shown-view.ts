import { createElement, useMemo } from "react";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useMenuKeys } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys";

import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuKeysResult } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys.types";
import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type { UseShownViewResult } from "./use-shown-view.types";
import type { MouseEvent, ReactElement } from "react";

// 🧩 Hook

/**
 * Works out the view shown and links to the others.
 */
export function useShownView(): UseShownViewResult {
  // 🪝 Hooks
  const { findOption, setSlice } = useQueryCatalog();
  const { isModified } = useMenuKeys();

  // 🏗 Setup

  // 💪 Handlers
  const toLinkedViews = useMemo(
    () => makeToLinkedViews(isModified, setSlice),
    [isModified, setSlice],
  );
  const toShownView = useMemo(() => makeToShownView(findOption), [findOption]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { toLinkedViews, toShownView, toViewed };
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

/** The views, each row drawn as a link where one is given. */
function makeToLinkedViews(
  isModified: UseMenuKeysResult["isModified"],
  setSlice: UseQueryCatalogResult["setSlice"],
): (
  value: QueryState,
  views: readonly QueryCatalogOption[],
  {
    required,
    toHref,
  }: Readonly<{
    required: ReadonlySet<QueryFilterRule>;
    toHref: ((next: QueryState) => string | undefined) | undefined;
  }>,
) => QueryCatalogNodeOption[] {
  return (
    value: QueryState,
    views: readonly QueryCatalogOption[],
    {
      required,
      toHref,
    }: Readonly<{
      required: ReadonlySet<QueryFilterRule>;
      toHref: ((next: QueryState) => string | undefined) | undefined;
    }>,
  ): QueryCatalogNodeOption[] => {
    const linked: QueryCatalogNodeOption[] = [];

    for (const option of views) {
      const view =
        option.children === undefined
          ? option
          : {
              ...option,
              children: makeToLinkedViews(isModified, setSlice)(
                value,
                option.children,
                {
                  required,
                  toHref,
                },
              ),
            };
      const href = toHref?.(
        setSlice(toViewed(value, view, required), "viewing", {
          view: view.slug,
        }),
      );

      linked.push(
        href === undefined
          ? view
          : {
              ...view,
              node: {
                label: view.name,
                render: toLinkUsing(isModified, href),
                value: view.slug,
              },
            },
      );
    }

    return linked;
  };
}

/** The picked view, unless the query no longer matches what it sets. */
function makeToShownView(
  findOption: UseQueryCatalogResult["findOption"],
): (
  views: readonly QueryCatalogOption[],
  value: QueryState,
  required: ReadonlySet<QueryFilterRule>,
) => string | undefined {
  return (
    views: readonly QueryCatalogOption[],
    value: QueryState,
    required: ReadonlySet<QueryFilterRule>,
  ): string | undefined => {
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

    const fields = new Set<string>();

    for (const { field } of required) fields.add(field);

    // Required rules are the reader's under any view, so neither side counts.
    const isShown =
      required.size === 0
        ? isSame(value, sets, keys)
        : isSame(
            {
              ...value,
              filtering: toFiltering(
                value.filtering?.rules.filter((rule) => !required.has(rule)),
              ),
            },
            {
              ...sets,
              filtering: toFiltering(
                sets.filtering?.rules.filter(
                  ({ either, field }) =>
                    either !== undefined || !fields.has(field),
                ),
              ),
            },
            keys,
          );

    return isShown ? picked : undefined;
  };
}

/** A filtering of some rules, or none without any. */
function toFiltering(
  rules: readonly QueryFilterRule[] | undefined,
): QueryState["filtering"] {
  return rules === undefined || rules.length === 0 ? undefined : { rules };
}

/** A row's link: the browser's on a modified click, else only a pick. */
function toLinkUsing(
  isModified: UseMenuKeysResult["isModified"],
  href: string,
): ReactElement {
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

/** The query with a view's slices in place of all but its required rules. */
function toViewed(
  value: QueryState,
  view: QueryCatalogOption | undefined,
  required: ReadonlySet<QueryFilterRule>,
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
  const viewed = { ...kept, ...view.query };

  if (required.size === 0) return viewed;

  const rules = [...required];
  const fields = new Set<string>();

  for (const { field } of required) fields.add(field);

  // The reader's own rule on a required attribute wins over the view's.
  for (const rule of view.query.filtering?.rules ?? []) {
    if (rule.either !== undefined || !fields.has(rule.field)) rules.push(rule);
  }

  return { ...viewed, filtering: { rules } };
}
