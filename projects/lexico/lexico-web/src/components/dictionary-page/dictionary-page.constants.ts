import {
  AttributeValueType,
  ConditionOperator,
} from "../../graphql/generated/operations";

import type { ApiAttributes } from "./dictionary-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryOperator,
} from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** Milliseconds the catalog is waited for: the page needs it. */
export const CATALOG_TIME_LIMIT = 10_000;

/** What the page lists, which its reads' keys start with. */
export const NOUN = "lemmas";

/** The layout of a link that names none, which the link leaves out. */
export const DEFAULT_LAYOUT = "table";

/** The layouts the results can be drawn in, the default first. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "Table", slug: "table" },
  { name: "List", slug: "list" },
  { name: "Grid", slug: "grid" },
];

/** The API's operators a search looks by, as the query bar names them. */
export const OPERATORS: Readonly<
  Partial<Record<ConditionOperator, QueryOperator>>
> = {
  [ConditionOperator.Between]: "BETWEEN",
  [ConditionOperator.Contains]: "CONTAINS",
  [ConditionOperator.Is]: "IS",
  [ConditionOperator.Matches]: "MATCHES",
  [ConditionOperator.Means]: "MEANS",
  [ConditionOperator.SimilarTo]: "SIMILAR_TO",
  [ConditionOperator.StartsWith]: "STARTS_WITH",
};

/** The sorts no strip adds from the attributes or a search. */
export const SORTS: readonly QueryCatalogOption[] = [
  { name: "Count", note: "Headings by how many lemmas", slug: "count" },
];

/** The API's kinds of value, as the query bar names them. */
export const VALUE_TYPES: Readonly<
  Record<
    AttributeValueType,
    NonNullable<QueryCatalog["attributes"][number]["valueType"]>
  >
> = {
  [AttributeValueType.Category]: "CATEGORY",
  [AttributeValueType.Date]: "DATE",
  [AttributeValueType.Duration]: "DURATION",
  [AttributeValueType.Number]: "NUMBER",
  [AttributeValueType.Period]: "PERIOD",
  [AttributeValueType.Text]: "TEXT",
};

/** The operators only text takes; every search uses one. */
export const TEXT_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "CONTAINS",
  "MATCHES",
  "MEANS",
  "SIMILAR_TO",
  "STARTS_WITH",
]);

/** What stands for the API's answer until it is read. */
export const EMPTY_ATTRIBUTES: ApiAttributes = {
  attributes: [],
  limits: {
    filterNodes: Number.POSITIVE_INFINITY,
    groupingFacets: Number.POSITIVE_INFINITY,
    selectingAttributes: Number.POSITIVE_INFINITY,
    sortingFacets: Number.POSITIVE_INFINITY,
  },
};
