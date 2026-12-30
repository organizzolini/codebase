import {
  COUNT_FORMAT,
  QUERY_MENU_LOADING_REASON,
} from "@codebase/presentation";

import type { MeandersCatalog } from "../../meanders-page.types";
import type { UseMeandersViewsResult } from "./use-meanders-views.types";
import type {
  Attribute,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Makes the views of the meanders' viewed attribute.
 */
export function useMeandersViews(): UseMeandersViewsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toViews };
}

// 🔏 Private Functions

/** The attribute whose values are the views: the one grouped by unpicked. */
function toViewAttribute({
  attributes,
  defaults,
}: MeandersCatalog): Attribute | undefined {
  const [grouped] = defaults.grouping.levels;

  return attributes.find(({ slug }) => slug === grouped);
}

/**
 * A view per value of the viewed attribute, in its order: its filter replaced,
 * everything else in the query kept.
 */
function toViews(
  catalog: MeandersCatalog,
  value: QueryState,
): QueryCatalogOption[] {
  // The views are attributes too: only a view the link names is known by then.
  if (catalog.isLoading === true) {
    return [
      ...catalog.views,
      { disabled: true, name: QUERY_MENU_LOADING_REASON, slug: "loading" },
    ];
  }

  const viewed = toViewAttribute(catalog)?.slug;
  const rules = value.filtering?.rules ?? [];
  const at = rules.findIndex(({ field }) => field === viewed);
  const others = rules.filter(({ field }) => field !== viewed);
  const place = at === -1 ? others.length : at;

  return catalog.attributes
    .flatMap((option) =>
      option.parents
        .filter(({ slug }) => slug === viewed)
        .map(({ order, slug }) => ({ field: slug, option, order })),
    )
    .toSorted((left, right) => left.order - right.order)
    .map(({ field, option }) => {
      const { isDisabled, link, name, note, slug } = option;
      const count = option.count ?? 0;
      const counted = `${COUNT_FORMAT.format(count)} meander${count === 1 ? "" : "s"}`;

      return {
        ...(isDisabled ? { disabled: true } : {}),
        links: link ? [{ href: link, label: "Reference" }] : [],
        name,
        note: note === "" ? counted : `${counted}. ${note}`,
        query: {
          filtering: {
            rules: others.toSpliced(place, 0, {
              field,
              operator: "IS",
              values: [slug],
            }),
          },
          ...(value.grouping && { grouping: value.grouping }),
          ...(value.sorting && { sorting: value.sorting }),
        },
        slug,
      };
    });
}
