import { BARE_ATTRIBUTE } from "./query-bar.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../query-link/components/query-language/query-language.types";
import type { Attribute } from "./components/attribute-menu/attribute-menu.types";
import type { QueryCatalog } from "./query-bar.types";

// 🔐 Private Functions

/** An attribute or value, offered nowhere unless its facts say so. */
const toSample = (
  slug: string,
  name: string,
  facts: Partial<Attribute> = {},
): Attribute => ({
  ...BARE_ATTRIBUTE,
  name,
  slug,
  ...facts,
});

/** Where a sample sits beneath its root or attribute. */
const toPlace = (slug: string, order: number): Partial<Attribute> => ({
  parents: [{ order, slug }],
});

// 🔑 Public Constants

/** A small catalog: one attribute's values not loaded yet. */
export const CATALOG: QueryCatalog = {
  attributes: [
    toSample("fields", "Fields"),
    toSample("tags", "Tags"),
    toSample("digits", "Digits", {
      ...toPlace("fields", 1),
      isFilterable: true,
      isSelectable: true,
      isSortable: true,
      links: [{ href: "https://oeis.org/A000040", label: "A000040" }],
      note: "How many digits",
      valueType: "NUMBER",
    }),
    toSample("parity", "Parity", {
      ...toPlace("fields", 2),
      isFilterable: true,
      isGroupable: true,
      isSelectable: true,
      isSortable: true,
      note: "Divisible by two or not",
      operators: ["CONTAINS"],
    }),
    toSample("primes", "Primes", { isFilterable: true, isGroupable: true }),
    toSample("prime", "Prime", { ...toPlace("tags", 1), isSelectable: true }),
    toSample("square", "Square", { ...toPlace("tags", 2), isSelectable: true }),
    toSample("even", "Even", toPlace("parity", 1)),
    toSample("odd", "Odd", toPlace("parity", 2)),
  ],
  displays: [
    { name: "Compact", slug: "compact" },
    { name: "Notes", slug: "notes" },
  ],
  layouts: [
    { name: "Table", slug: "table" },
    { name: "Cards", slug: "cards" },
  ],
  views: [
    { name: "Overview", slug: "overview" },
    { name: "Detail", slug: "detail" },
  ],
};

/** The default of the required filter. */
export const ROWS: QueryFilterRule = {
  field: "rows",
  operator: "IS",
  values: ["4"],
};

/** A catalog that requires a filter on Rows. */
export const REQUIRED_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    ...CATALOG.attributes,
    toSample("rows", "Rows", {
      defaultFilter: { operator: ROWS.operator, values: ROWS.values },
      isFilteringRequired: true,
    }),
    toSample("3", "Three", toPlace("rows", 1)),
    toSample("4", "Four", toPlace("rows", 2)),
    toSample("5", "Five", toPlace("rows", 3)),
  ],
};

/** A query with no optional slice set. */
export const EMPTY_QUERY: QueryState = { display: [], layout: "table" };

/** Every slice set, to show strips leave others alone. */
export const FULL_QUERY: QueryState = {
  display: ["notes"],
  filtering: {
    rules: [{ field: "parity", operator: "IS", values: ["even"] }],
  },
  grouping: { facets: ["parity"] },
  layout: "table",
  pagination: { page: 3, size: 25 },
  selecting: { attributes: ["digits", "prime"] },
  sorting: { facets: [{ field: "digits", order: "ASCENDING" }] },
  viewing: { view: "overview" },
};

/** A catalog with text to search: one attribute takes every text operator. */
export const SEARCH_CATALOG: QueryCatalog = {
  ...CATALOG,
  attributes: [
    ...CATALOG.attributes,
    toSample("title", "Title", {
      isFilterable: true,
      isSortable: true,
      operators: [
        "MEANS",
        "SIMILAR_TO",
        "CONTAINS",
        "STARTS_WITH",
        "IS",
        "MATCHES",
      ],
      valueType: "TEXT",
    }),
  ],
  search: [{ field: "title", operator: "MATCHES" }],
};

/** A query as a router writes it into a link, one parameter per part. */
export function writeQuery(
  query: Partial<QueryState>,
): Record<string, unknown> {
  const written = new URLSearchParams();

  for (const [key, part] of Object.entries<unknown>(query)) {
    written.set(key, JSON.stringify(part));
  }

  return Object.fromEntries(
    [...new URLSearchParams(written.toString())].map(
      ([key, text]): [string, unknown] => [key, JSON.parse(text)],
    ),
  );
}
