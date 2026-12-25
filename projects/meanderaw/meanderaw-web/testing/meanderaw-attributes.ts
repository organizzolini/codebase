import { toQueryCatalog } from "../src/components/meanders-page/meanders-page.utilities";

import type { ApiAttributes } from "../src/components/meanders-page/meanders-page.types";

/** One attribute as the API lists it, a number every strip offers. */
export function toApiAttribute(
  attribute: Partial<ApiAttributes["attributes"][number]> & { slug: string },
): ApiAttributes["attributes"][number] {
  return {
    count: 1,
    defaultFilter: null,
    isDisabled: false,
    isFilterable: true,
    isFilteringRequired: false,
    isGroupable: true,
    isGroupingDefault: false,
    isSelectable: true,
    isSelectingDefault: false,
    isSortable: true,
    isSortingDefault: false,
    link: null,
    name: attribute.slug,
    note: "",
    parents: [],
    value: null,
    valueType: "NUMBER",
    ...attribute,
  };
}

/** A value at its place among its attribute's, which no strip groups or sorts. */
export function toApiValue(
  parent: string,
  order: number,
  value: Partial<ApiAttributes["attributes"][number]> & { slug: string },
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    isGroupable: false,
    isSortable: false,
    parents: [{ order, slug: parent }],
    valueType: null,
    ...value,
  });
}

/** A root, which heads the attributes under it and is offered nowhere. */
function toApiRoot(
  slug: string,
  name: string,
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    count: null,
    isFilterable: false,
    isGroupable: false,
    isSelectable: false,
    isSortable: false,
    name,
    slug,
    valueType: null,
  });
}

/** A few attributes of every kind the site treats differently. */
export const API_ATTRIBUTES: ApiAttributes = {
  attributes: [
    toApiRoot("size", "Size"),
    toApiAttribute({
      count: 3,
      defaultFilter: { operator: "IS", values: ["rows-4"] },
      isFilteringRequired: true,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Rows",
      parents: [{ order: 1, slug: "size" }],
      slug: "rows",
    }),
    toApiValue("rows", 1, { name: "3", slug: "rows-3", value: 3 }),
    toApiValue("rows", 2, { name: "4", slug: "rows-4", value: 4 }),
    toApiAttribute({
      count: 3,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Columns",
      parents: [{ order: 2, slug: "size" }],
      slug: "columns",
    }),
    toApiValue("columns", 1, { name: "2", slug: "columns-2", value: 2 }),
    toApiAttribute({
      count: 2,
      isGroupingDefault: true,
      isSelectingDefault: true,
      isSortable: false,
      name: "Pattern",
      slug: "pattern",
      valueType: "CATEGORY",
    }),
    toApiValue("pattern", 2, { name: "Comb", slug: "comb" }),
    toApiValue("pattern", 1, {
      count: 1234,
      link: "https://example.org/arcade",
      name: "Arcade",
      note: "Loops and forks.",
      slug: "arcade",
    }),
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
