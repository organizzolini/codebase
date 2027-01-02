import { createElement } from "react";

import { VIEW_SLICES } from "../../../../../../query-bar.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuKeysResult } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys.types";
import type {
  QueryCatalogNodeOption,
  QueryCatalogOption,
} from "../../../../../../query-bar.types";
import type { UseShownViewResult } from "./use-shown-view.types";
import type { ComponentProps, MouseEvent, ReactElement } from "react";

// 🧩 Hook

/**
 * Works out the view shown and links to the others.
 */
export function useShownView(): UseShownViewResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findMatchingView, toLinkedViews, toShownView, toViewed };
}

// 🔏 Private Functions

/** The first view the query filters, groups and sorts as, whichever was picked. */
function findMatchingView(
  views: readonly Pick<QueryCatalogOption, "query" | "slug">[],
  value: Pick<QueryState, "filtering" | "grouping" | "sorting">,
): string | undefined {
  // A loop rather than a finding callback keeps the call stacks shallow.
  for (const { query, slug } of views) {
    if (query !== undefined && isSame(value, query, VIEW_SLICES)) return slug;
  }

  return undefined;
}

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

/** The required rules on attributes a view has no rule of its own on. */
function listOwnRules(
  { filtering }: NonNullable<QueryCatalogOption["query"]>,
  required: ReadonlySet<QueryFilterRule>,
): QueryFilterRule[] {
  const named = new Set<string>();
  const own: QueryFilterRule[] = [];

  for (const { either, field } of filtering?.rules ?? []) {
    if (either === undefined) named.add(field);
  }

  for (const rule of required) {
    if (!named.has(rule.field)) own.push(rule);
  }

  return own;
}

/** A filtering of some rules, or none without any. */
function toFiltering(
  rules: readonly QueryFilterRule[] | undefined,
): QueryState["filtering"] {
  return rules === undefined || rules.length === 0 ? undefined : { rules };
}

/** A row's link: the browser's on a modified click, else only a pick. */
function toLink(
  toHref: () => string,
  isModified: UseMenuKeysResult["isModified"],
): ReactElement {
  // The row draws its content inside, so none is written here.
  return createElement(ViewLink, {
    onClick: (event: MouseEvent) => {
      // A modified click is the browser's, to open the link elsewhere.
      if (!isModified(event)) event.preventDefault();
    },
    toHref,
  });
}

/** The views, each row drawn as a link where one is given. */
function toLinkedViews(
  value: QueryState,
  views: readonly QueryCatalogOption[],
  {
    isModified,
    required,
    setSlice,
    toHref,
  }: Readonly<{
    isModified: UseMenuKeysResult["isModified"];
    required: ReadonlySet<QueryFilterRule>;
    setSlice: UseQueryCatalogResult["setSlice"];
    toHref: ((next: QueryState) => string) | undefined;
  }>,
): QueryCatalogNodeOption[] {
  const linked: QueryCatalogNodeOption[] = [];

  for (const option of views) {
    const view =
      option.children === undefined
        ? option
        : {
            ...option,
            children: toLinkedViews(value, option.children, {
              isModified,
              required,
              setSlice,
              toHref,
            }),
          };
    const next = setSlice(toViewed(value, view, required), "viewing", {
      view: view.slug,
    });

    linked.push(
      toHref === undefined
        ? view
        : {
            ...view,
            node: {
              label: view.name,
              render: toLink(() => toHref(next), isModified),
              value: view.slug,
            },
          },
    );
  }

  return linked;
}

/** The picked view, unless the query no longer matches what it sets. */
function toShownView(
  views: readonly QueryCatalogOption[],
  value: QueryState,
  {
    findOption,
    required,
  }: Readonly<{
    findOption: UseQueryCatalogResult["findOption"];
    required: ReadonlySet<QueryFilterRule>;
  }>,
): string | undefined {
  const picked = value.viewing?.view;
  const query = findOption(views, picked ?? "")?.query;

  if (query === undefined) {
    return picked;
  }

  // Turning pages is still the same view.
  const { pagination: _pagination, viewing: _viewing, ...sets } = query;
  const keys = new Set([...VIEW_SLICES, ...Object.keys(sets)]);

  // A required rule the view names none of is the reader's, so it does not count.
  const own = new Set(listOwnRules(query, required));
  const isShown = isSame(
    {
      ...value,
      filtering: toFiltering(
        value.filtering?.rules.filter((rule) => !own.has(rule)),
      ),
    },
    { ...sets, filtering: toFiltering(sets.filtering?.rules) },
    keys,
  );

  return isShown ? picked : undefined;
}

/** The query with a view's slices in place of its own, but for required rules the view names none of. */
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
  const own = listOwnRules(view.query, required);

  return own.length === 0
    ? viewed
    : {
        ...viewed,
        filtering: { rules: [...own, ...(view.query.filtering?.rules ?? [])] },
      };
}

/** A link whose address is worked out as the menu draws it, not before. */
function ViewLink({
  toHref,
  ...link
}: Readonly<ComponentProps<"a"> & { toHref: () => string }>): ReactElement {
  return createElement("a", { ...link, href: toHref() });
}
