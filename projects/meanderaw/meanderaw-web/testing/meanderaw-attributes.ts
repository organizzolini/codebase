import { toQueryCatalog } from "../src/components/meanders-page/meanders-page.utilities";

import type { ApiAttributes } from "../src/components/meanders-page/meanders-page.types";

/** One attribute as the API lists it, a field unless it names a parent. */
export function toApiAttribute(
  attribute: Partial<ApiAttributes["attributes"][number]> & { slug: string },
): ApiAttributes["attributes"][number] {
  return {
    count: 1,
    isDisabled: false,
    isFilteringRequired: false,
    isGroupingDefault: false,
    isSelectingDefault: false,
    isSortingDefault: false,
    link: null,
    name: attribute.slug,
    note: "",
    parent: null,
    parents: [],
    strips:
      attribute.parent === undefined
        ? ["FILTER", "GROUP", "SELECT", "SORT"]
        : ["FILTER", "SELECT"],
    value: null,
    valueType: attribute.parent === undefined ? "NUMBER" : null,
    ...attribute,
  };
}

/** A root, which heads the attributes under it and is offered nowhere. */
function toApiRoot(
  slug: string,
  name: string,
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    count: null,
    name,
    slug,
    strips: [],
    valueType: null,
  });
}

/** A few attributes of every kind the site treats differently. */
export const API_ATTRIBUTES: ApiAttributes = {
  attributes: [
    toApiRoot("size", "Size"),
    toApiAttribute({
      count: 3,
      isFilteringRequired: true,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Rows",
      parents: [{ order: 1, slug: "size" }],
      slug: "rows",
    }),
    toApiAttribute({ name: "3", parent: "rows", slug: "rows-3", value: 3 }),
    toApiAttribute({ name: "4", parent: "rows", slug: "rows-4", value: 4 }),
    toApiAttribute({
      count: 3,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Columns",
      parents: [{ order: 2, slug: "size" }],
      slug: "columns",
    }),
    toApiAttribute({
      name: "2",
      parent: "columns",
      slug: "columns-2",
      value: 2,
    }),
    toApiAttribute({
      count: 2,
      isGroupingDefault: true,
      isSelectingDefault: true,
      name: "Pattern",
      slug: "pattern",
      strips: ["FILTER", "GROUP", "SELECT"],
      valueType: "CATEGORY",
    }),
    toApiAttribute({
      count: 1234,
      link: "https://example.org/arcade",
      name: "Arcade",
      note: "Loops and forks.",
      parent: "pattern",
      slug: "arcade",
    }),
    toApiAttribute({ name: "Comb", parent: "pattern", slug: "comb" }),
    toApiRoot("pieces", "Pieces"),
    toApiAttribute({
      count: 0,
      isDisabled: true,
      name: "Unseen",
      parents: [{ order: 1, slug: "pieces" }],
      slug: "unseen",
    }),
  ],
  limits: {
    filterNodes: 64,
    groupingFilters: 64,
    groupingLevels: 8,
    selectingAttributes: 128,
    sortingLevels: 8,
  },
};

/** The catalog of the fixture attributes. */
export const CATALOG = toQueryCatalog(API_ATTRIBUTES);
