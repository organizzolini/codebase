import {
  DEFAULT_SORT_LABEL,
  SORT_EXPANDED,
} from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.constants";
import { useSortLabels } from "../use-sort-labels/use-sort-labels";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  UseSortFacetsProperties,
  UseSortFacetsResult,
} from "./use-sort-facets.types";

// 🧩 Hook

/**
 * Gives one facet for each sort: its label, icon and direction, the tree that replaces it and what its ellipsis does.
 */
export function useSortFacets(
  properties: Readonly<UseSortFacetsProperties>,
): UseSortFacetsResult {
  const {
    bySlug,
    fields,
    fold,
    isDefault,
    items,
    levels,
    menus,
    onChange,
    sorts,
  } = properties;

  // 🪝 Hooks
  const { createFacetMenu, createMenuModel, keepHiddenValues } = menus;
  const { getSortFacetIcon, labelSortFacet, listSortNames, pathSort } =
    useSortLabels();
  const {
    createSortFacetActions,
    isSortChoice,
    replaceSortAt,
    toSorts,
    toSortValue,
  } = levels;

  // 🏗 Setup
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, current] of sorts.entries()) {
    const direction = current.sortDirection ?? "ASC";

    facets.push({
      direction,
      ellipsis: {
        ...createSortFacetActions(sorts, index, {
          isDefault,
          onSortChange: onChange,
        }),
        onFold: fold,
        reverseTo: direction === "ASC" ? "DESC" : "ASC",
      },
      icon: getSortFacetIcon(current, fields, bySlug),
      key: `${current.sortKey ?? ""}|${current.tag ?? current.metric ?? ""}`,
      label: isDefault
        ? DEFAULT_SORT_LABEL
        : labelSortFacet(current, fields, bySlug),
      menu: createMenuModel(
        createFacetMenu(items, {
          defaultExpanded: SORT_EXPANDED,
          onPick: (picked) => {
            onChange(replaceSortAt(sorts, index, picked));
          },
          relationSelection: {
            onValueChange: (next) => {
              onChange(
                toSorts(
                  keepHiddenValues(next, toSortValue(sorts), items),
                  sorts,
                ),
              );
            },
            value: toSortValue(sorts),
          },
          selectable: isSortChoice,
          value: toSortValue([current]),
          verb: "Sort",
        }),
        "Sort by...",
      ),
      title: pathSort(current, fields),
    });
  }

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    defaultExpanded: SORT_EXPANDED,
    items,
    multiple: true,
    onValueChange: (next) => {
      onChange(
        toSorts(keepHiddenValues(next, toSortValue(sorts), items), sorts),
      );
    },
    parentBoxes: true,
    placeholder: "Sort by...",
    selectable: isSortChoice,
    value: toSortValue(sorts),
    verb: "Sort",
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets,
    menu,
    names: listSortNames(sorts, isDefault, { bySlug, fields }),
  };
}
