import { toQueryCatalog } from "../src/components/meanders-page/meanders-page.utilities";

import type { ApiAttributes } from "../src/components/meanders-page/meanders-page.types";

/** What the API compares a number with. */
const NUMBER_OPERATORS: ApiAttributes["attributes"][number]["operators"] = [
  "IS",
  "BETWEEN",
  "AT_LEAST",
  "AT_MOST",
  "GREATER_THAN",
  "LESS_THAN",
  "ANY",
];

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
    isMultivalued: false,
    isSelectable: true,
    isSelectingDefault: false,
    isSortable: true,
    isSortingDefault: false,
    link: null,
    name: attribute.slug,
    note: "",
    operators: NUMBER_OPERATORS,
    parents: [],
    valueType: "NUMBER",
    ...attribute,
  };
}

/** A value at its place among its attribute's, flagged as the API flags it. */
export function toApiValue(
  parent: string,
  order: number,
  value: Partial<ApiAttributes["attributes"][number]> & { slug: string },
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    isGroupable: false,
    isMultivalued: false,
    isSortable: false,
    operators: [],
    parents: [{ order, slug: parent }],
    valueType: null,
    ...value,
  });
}

/** A category under a root, which holds several of its values. */
function toApiCategory(
  parent: string,
  order: number,
  attribute: Partial<ApiAttributes["attributes"][number]> & { slug: string },
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    isMultivalued: true,
    isSortable: false,
    operators: ["IS", "ALL_OF", "ANY"],
    parents: [{ order, slug: parent }],
    valueType: "CATEGORY",
    ...attribute,
  });
}

/** A root, which heads the attributes under it. */
function toApiRoot(
  slug: string,
  name: string,
): ApiAttributes["attributes"][number] {
  return toApiAttribute({
    count: null,
    isFilterable: false,
    isGroupable: false,
    isMultivalued: false,
    isSelectable: false,
    isSortable: false,
    name,
    operators: [],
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
      defaultFilter: { operator: "IS", values: ["4"] },
      isFilteringRequired: true,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Rows",
      parents: [{ order: 1, slug: "size" }],
      slug: "rows",
    }),
    toApiValue("rows", 1, { name: "3", slug: "rows-3" }),
    toApiValue("rows", 2, { name: "4", slug: "rows-4" }),
    toApiAttribute({
      count: 3,
      isSelectingDefault: true,
      isSortingDefault: true,
      name: "Columns",
      parents: [{ order: 2, slug: "size" }],
      slug: "columns",
    }),
    toApiValue("columns", 1, { name: "2", slug: "columns-2" }),
    toApiRoot("patterns", "Patterns"),
    toApiCategory("patterns", 1, {
      count: 2,
      isGroupingDefault: true,
      isSelectingDefault: true,
      name: "Pattern",
      slug: "pattern",
    }),
    toApiValue("pattern", 2, { name: "Comb", slug: "comb" }),
    toApiValue("pattern", 1, {
      count: 1234,
      link: "https://example.org/arcade",
      name: "Arcade",
      note: "Loops and forks.",
      slug: "arcade",
    }),
    toApiCategory("patterns", 2, { name: "Trait", slug: "trait" }),
    toApiValue("trait", 1, { name: "Closed Loop", slug: "closed-loop" }),
    toApiRoot("lines", "Lines"),
    toApiAttribute({
      name: "Dot Count",
      note: "Points that carry no ink.",
      parents: [{ order: 1, slug: "lines" }],
      slug: "dot-count",
    }),
    toApiValue("dot-count", 1, { name: "2", slug: "dot-count-2" }),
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
    filterNodes: 256,
    groupingFacets: 8,
    selectingAttributes: 128,
    sortingAttributes: 2,
    sortingFacets: 8,
  },
};

/** The catalog of the fixture attributes. */
export const CATALOG = toQueryCatalog(API_ATTRIBUTES);
