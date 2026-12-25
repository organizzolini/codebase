import {
  ConditionOperator,
  QueryStrip,
} from "../../graphql/generated/operations";

import type {
  QueryAttribute,
  QueryCatalogOption,
  QueryOperator,
} from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** Milliseconds the catalog is waited for: the page needs it. */
export const CATALOG_TIME_LIMIT = 10_000;

/** What the page lists, which its reads' keys start with. */
export const NOUN = "lemmas";

/** A discrete attribute's last option: lemmas with none of its values. */
export const OTHER_OPTION: Readonly<QueryCatalogOption> = {
  name: "Other",
  note: "Has none of these values.",
  slug: "other",
  solo: true,
};

/** The layout of a link that names none, which the link leaves out. */
export const DEFAULT_LAYOUT = "table";

/** The layouts the results can be drawn in, the default first. */
export const LAYOUTS: readonly QueryCatalogOption[] = [
  { name: "Table", slug: "table" },
  { name: "List", slug: "list" },
];

/** The API's operators the query bar draws, as it names them. */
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

/** The API's strips, as the query bar names them. */
export const STRIPS: Readonly<
  Record<QueryStrip, QueryAttribute["strips"][number]>
> = {
  [QueryStrip.Filter]: "filter",
  [QueryStrip.Group]: "group",
  [QueryStrip.Select]: "select",
  [QueryStrip.Sort]: "sort",
};
